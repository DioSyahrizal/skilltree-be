import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import type { Request, Response } from 'express';
import { ZodValidationException } from 'nestjs-zod';

interface ZodIssueLike {
  readonly code?: string;
  readonly message?: string;
  readonly path?: ReadonlyArray<PropertyKey>;
}

interface NormalizedError {
  statusCode: number;
  code: string;
  message: string;
  details?: unknown;
}

const STATUS_CODES: Readonly<Record<number, string>> = {
  [HttpStatus.BAD_REQUEST]: 'BAD_REQUEST',
  [HttpStatus.UNAUTHORIZED]: 'UNAUTHORIZED',
  [HttpStatus.FORBIDDEN]: 'FORBIDDEN',
  [HttpStatus.NOT_FOUND]: 'NOT_FOUND',
  [HttpStatus.METHOD_NOT_ALLOWED]: 'METHOD_NOT_ALLOWED',
  [HttpStatus.CONFLICT]: 'CONFLICT',
  [HttpStatus.PAYLOAD_TOO_LARGE]: 'PAYLOAD_TOO_LARGE',
  [HttpStatus.UNSUPPORTED_MEDIA_TYPE]: 'UNSUPPORTED_MEDIA_TYPE',
  [HttpStatus.UNPROCESSABLE_ENTITY]: 'UNPROCESSABLE_ENTITY',
  [HttpStatus.TOO_MANY_REQUESTS]: 'TOO_MANY_REQUESTS',
  [HttpStatus.INTERNAL_SERVER_ERROR]: 'INTERNAL_SERVER_ERROR',
  [HttpStatus.BAD_GATEWAY]: 'BAD_GATEWAY',
  [HttpStatus.SERVICE_UNAVAILABLE]: 'SERVICE_UNAVAILABLE',
  [HttpStatus.GATEWAY_TIMEOUT]: 'GATEWAY_TIMEOUT',
};

/**
 * Maps every thrown error to the contract in docs/API.md §2:
 * { statusCode, code, message, details?, timestamp, path }.
 *
 * To use a domain-specific code, throw an HttpException with a payload:
 *   throw new ConflictException({
 *     message: 'Adding this prerequisite would create a cycle.',
 *     code: 'SKILL_DEPENDENCY_CYCLE',
 *     details: { skillId, prerequisiteSkillId },
 *   });
 */
@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger(AllExceptionsFilter.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const request = ctx.getRequest<Request>();
    const response = ctx.getResponse<Response>();

    const error = this.normalize(exception);

    if (error.statusCode >= HttpStatus.INTERNAL_SERVER_ERROR) {
      this.logger.error(
        `${request.method} ${request.originalUrl} failed with ${error.statusCode} ${error.code}`,
        exception instanceof Error
          ? (exception.stack ?? exception.message)
          : String(exception),
      );
    }

    response.status(error.statusCode).json({
      statusCode: error.statusCode,
      code: error.code,
      message: error.message,
      ...(error.details === undefined ? {} : { details: error.details }),
      timestamp: new Date().toISOString(),
      path: request.originalUrl.split('?')[0],
    });
  }

  private normalize(exception: unknown): NormalizedError {
    if (exception instanceof ZodValidationException) {
      const zodError = exception.getZodError() as
        { issues?: unknown } | undefined;
      const issues = Array.isArray(zodError?.issues)
        ? (zodError.issues as ZodIssueLike[])
        : [];

      return {
        statusCode: HttpStatus.BAD_REQUEST,
        code: 'VALIDATION_FAILED',
        message: 'Validation failed',
        details: {
          errors: issues.map((issue) => ({
            path: (issue.path ?? []).map(String),
            message: issue.message ?? 'Invalid value',
            code: issue.code,
          })),
        },
      };
    }

    if (exception instanceof HttpException) {
      const statusCode = exception.getStatus();
      const rawResponse = exception.getResponse();
      const payload: Record<string, unknown> =
        typeof rawResponse === 'string'
          ? { message: rawResponse }
          : (rawResponse as Record<string, unknown>);

      const rawMessage = payload.message;
      const message = Array.isArray(rawMessage)
        ? rawMessage.map(String).join(', ')
        : typeof rawMessage === 'string' && rawMessage.length > 0
          ? rawMessage
          : exception.message;

      return {
        statusCode,
        code:
          typeof payload.code === 'string' && payload.code.length > 0
            ? payload.code
            : (STATUS_CODES[statusCode] ?? `HTTP_${statusCode}`),
        message,
        ...(payload.details === undefined ? {} : { details: payload.details }),
      };
    }

    // Never leak stack traces or internal details to the client.
    return {
      statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
      code: 'INTERNAL_SERVER_ERROR',
      message: 'Internal server error',
    };
  }
}
