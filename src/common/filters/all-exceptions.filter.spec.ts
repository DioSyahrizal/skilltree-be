import {
  ArgumentsHost,
  ConflictException,
  HttpException,
  Logger,
  NotFoundException,
  ServiceUnavailableException,
} from '@nestjs/common';
import { ZodValidationException } from 'nestjs-zod';
import { AllExceptionsFilter } from './all-exceptions.filter.js';

function createHost(path = '/api/v1/things') {
  const json = vi.fn();
  const status = vi.fn().mockReturnValue({ json });
  const request = { method: 'GET', originalUrl: `${path}?x=1` };
  const response = { status };
  const host = {
    switchToHttp: () => ({
      getRequest: () => request,
      getResponse: () => response,
    }),
  } as unknown as ArgumentsHost;

  return { host, status, json, path };
}

describe('AllExceptionsFilter', () => {
  const filter = new AllExceptionsFilter();

  beforeEach(() => {
    vi.spyOn(Logger.prototype, 'error').mockImplementation(() => undefined);
  });

  it('maps an HttpException to the API error contract', () => {
    const { host, status, json } = createHost();

    filter.catch(new NotFoundException('User 123 not found'), host);

    expect(status).toHaveBeenCalledWith(404);
    const body = json.mock.calls[0][0];
    expect(body).toMatchObject({
      statusCode: 404,
      code: 'NOT_FOUND',
      message: 'User 123 not found',
      path: '/api/v1/things',
    });
    expect(body).not.toHaveProperty('details');
    expect(Number.isNaN(Date.parse(body.timestamp))).toBe(false);
    expect(body).not.toHaveProperty('stack');
  });

  it('uses the default code for a status without a custom one', () => {
    const { host, status, json } = createHost();

    filter.catch(new ConflictException('Email taken'), host);

    expect(status).toHaveBeenCalledWith(409);
    expect(json.mock.calls[0][0]).toMatchObject({
      statusCode: 409,
      code: 'CONFLICT',
      message: 'Email taken',
    });
  });

  it('keeps a custom code and details from the exception payload', () => {
    const { host, status, json } = createHost();

    filter.catch(
      new ServiceUnavailableException({
        message: 'Database is not reachable',
        code: 'DATABASE_UNAVAILABLE',
        details: { database: 'down' },
      }),
      host,
    );

    expect(status).toHaveBeenCalledWith(503);
    expect(json.mock.calls[0][0]).toMatchObject({
      statusCode: 503,
      code: 'DATABASE_UNAVAILABLE',
      message: 'Database is not reachable',
      details: { database: 'down' },
    });
  });

  it('falls back to HTTP_<status> for an unmapped status code', () => {
    const { host, json } = createHost();

    filter.catch(new HttpException('teapot', 418), host);

    expect(json.mock.calls[0][0]).toMatchObject({
      statusCode: 418,
      code: 'HTTP_418',
      message: 'teapot',
    });
  });

  it('turns Zod validation issues into a VALIDATION_FAILED response', () => {
    const { host, status, json } = createHost();

    filter.catch(
      new ZodValidationException({
        issues: [
          {
            code: 'too_small',
            message: 'Too short',
            path: ['password'],
          },
        ],
      }),
      host,
    );

    expect(status).toHaveBeenCalledWith(400);
    expect(json.mock.calls[0][0]).toMatchObject({
      statusCode: 400,
      code: 'VALIDATION_FAILED',
      message: 'Validation failed',
      details: {
        errors: [
          { path: ['password'], message: 'Too short', code: 'too_small' },
        ],
      },
    });
  });

  it('hides internal error details behind a 500', () => {
    const { host, status, json } = createHost();
    const errorSpy = vi
      .spyOn(Logger.prototype, 'error')
      .mockImplementation(() => undefined);

    filter.catch(new Error('connection string leaked here'), host);

    expect(status).toHaveBeenCalledWith(500);
    const body = json.mock.calls[0][0];
    expect(body).toMatchObject({
      statusCode: 500,
      code: 'INTERNAL_SERVER_ERROR',
      message: 'Internal server error',
    });
    expect(body).not.toHaveProperty('details');
    expect(JSON.stringify(body)).not.toContain('connection string');
    expect(errorSpy).toHaveBeenCalled();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });
});
