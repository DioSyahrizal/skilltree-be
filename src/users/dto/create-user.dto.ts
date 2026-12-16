// Shared Zod schemas for the users resource.
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';
import type { Prisma } from '../../generated/prisma/client.js';

export const CreateUserSchema = z.object({
  email: z.email(),
  password: z.string().min(8, 'Password must be at least 8 characters'),
});

export const UserParamsSchema = z.object({
  // Prisma's `@default(uuid())` generates UUID v4, so don't narrow this to
  // `z.uuidv7()` or every id coming out of the database fails validation.
  id: z.uuid(),
});

// The columns that are safe to expose over HTTP.
export const userResponseSelect = {
  id: true,
  email: true,
  createdAt: true,
  updatedAt: true,
} satisfies Prisma.UserSelect;

export type UserResponse = Prisma.UserGetPayload<{
  select: typeof userResponseSelect;
}>;

// DTO classes wired up by the global ZodValidationPipe.
export class CreateUserDto extends createZodDto(CreateUserSchema) {}
export class UserParamsDto extends createZodDto(UserParamsSchema) {}
