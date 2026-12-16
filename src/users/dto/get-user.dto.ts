import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';
import type { UserResponse } from './create-user.dto.js';

export const ListUsersQuerySchema = z.object({
  // Query strings arrive as strings, so coerce before validating.
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
});

export interface PaginatedUsers {
  data: UserResponse[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export class ListUsersQueryDto extends createZodDto(ListUsersQuerySchema) {}
