import { z } from 'zod';

/**
 * Environment contract. Validated at boot by ConfigModule; a missing or
 * malformed value stops the app instead of failing on the first request.
 */
export const envSchema = z.object({
  NODE_ENV: z
    .enum(['development', 'test', 'production'])
    .default('development'),
  PORT: z.coerce.number().int().min(1).max(65535).default(3000),
  DATABASE_URL: z.string().min(1, 'DATABASE_URL must be set'),
});

export type Env = z.infer<typeof envSchema>;
