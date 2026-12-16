import { ListUsersQuerySchema } from './get-user.dto.js';

describe('ListUsersQuerySchema', () => {
  it('applies defaults when no query is provided', () => {
    const result = ListUsersQuerySchema.safeParse({});

    expect(result.success).toBe(true);
    expect(result.data).toEqual({ page: 1, limit: 10 });
  });

  it('coerces query strings to numbers', () => {
    const result = ListUsersQuerySchema.safeParse({ page: '2', limit: '5' });

    expect(result.success).toBe(true);
    expect(result.data).toEqual({ page: 2, limit: 5 });
  });

  it('rejects a page below 1', () => {
    expect(ListUsersQuerySchema.safeParse({ page: '0' }).success).toBe(false);
  });

  it('rejects a limit above 100', () => {
    expect(ListUsersQuerySchema.safeParse({ limit: '101' }).success).toBe(
      false,
    );
  });

  it('rejects a non-numeric page', () => {
    expect(ListUsersQuerySchema.safeParse({ page: 'abc' }).success).toBe(false);
  });
});
