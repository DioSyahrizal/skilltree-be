import { envSchema } from './env.schema.js';

const validEnv = {
  DATABASE_URL:
    'postgresql://skilltree:skilltree@localhost:5432/skilltree?schema=public',
};

describe('envSchema', () => {
  it('accepts the required variables and applies defaults', () => {
    const env = envSchema.parse(validEnv);

    expect(env).toMatchObject({
      NODE_ENV: 'development',
      PORT: 3000,
      DATABASE_URL: validEnv.DATABASE_URL,
    });
  });

  it('coerces PORT from the environment string', () => {
    const env = envSchema.parse({ ...validEnv, PORT: '4000' });

    expect(env.PORT).toBe(4000);
  });

  it('rejects a missing DATABASE_URL', () => {
    expect(envSchema.safeParse({}).success).toBe(false);
  });

  it('rejects an empty DATABASE_URL', () => {
    expect(envSchema.safeParse({ DATABASE_URL: '' }).success).toBe(false);
  });

  it('rejects a non-numeric PORT', () => {
    expect(
      envSchema.safeParse({ ...validEnv, PORT: 'not-a-port' }).success,
    ).toBe(false);
  });

  it('rejects an unknown NODE_ENV', () => {
    expect(
      envSchema.safeParse({ ...validEnv, NODE_ENV: 'staging' }).success,
    ).toBe(false);
  });
});
