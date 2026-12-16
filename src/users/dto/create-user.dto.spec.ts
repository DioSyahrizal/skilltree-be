import { CreateUserSchema, UserParamsSchema } from './create-user.dto.js';

describe('user schemas', () => {
  describe('CreateUserSchema', () => {
    it('accepts a valid payload without passwordHash', () => {
      const result = CreateUserSchema.safeParse({
        email: 'ada@example.com',
        password: 'correct-horse',
      });

      expect(result.success).toBe(true);
    });

    it('rejects an invalid email', () => {
      const result = CreateUserSchema.safeParse({
        email: 'not-an-email',
        password: 'correct-horse',
      });

      expect(result.success).toBe(false);
    });

    it('rejects a password shorter than 8 characters', () => {
      const result = CreateUserSchema.safeParse({
        email: 'ada@example.com',
        password: 'short',
      });

      expect(result.success).toBe(false);
    });

    it('strips a passwordHash sent by the client', () => {
      const result = CreateUserSchema.safeParse({
        email: 'ada@example.com',
        password: 'correct-horse',
        passwordHash: 'client-supplied',
      });

      expect(result.success).toBe(true);
      expect(result.data).not.toHaveProperty('passwordHash');
    });
  });

  describe('UserParamsSchema', () => {
    it('accepts a v4 uuid', () => {
      const result = UserParamsSchema.safeParse({
        id: 'd07a9049-c978-432a-985b-d8f93de632fc',
      });

      expect(result.success).toBe(true);
    });

    it('rejects a non-uuid id', () => {
      const result = UserParamsSchema.safeParse({ id: '42' });

      expect(result.success).toBe(false);
    });
  });
});
