import { Prisma } from '../generated/prisma/client.js';
import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { HashingService } from '../hashing/hashing.service.js';
import {
  CreateUserDto,
  UserParamsDto,
  userResponseSelect,
  type UserResponse,
} from './dto/create-user.dto.js';
import { PaginatedUsers } from './dto/get-user.dto.js';

@Injectable()
export class UsersService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly hashing: HashingService,
  ) {}

  async findAll(page = 1, limit = 10): Promise<PaginatedUsers> {
    const safePage = Math.max(1, page);
    const safeLimit = Math.min(Math.max(1, limit), 100);
    const skip = (safePage - 1) * safeLimit;

    const [data, total] = await this.prisma.$transaction([
      this.prisma.user.findMany({
        select: userResponseSelect,
        skip,
        take: safeLimit,
        orderBy: [{ createdAt: 'asc' }, { id: 'asc' }],
      }),
      this.prisma.user.count(),
    ]);

    return {
      data,
      meta: {
        total,
        page: safePage,
        limit: safeLimit,
        totalPages: Math.ceil(total / safeLimit),
      },
    };
  }

  async find(user: UserParamsDto): Promise<UserResponse> {
    const found = await this.prisma.user.findUnique({
      where: { id: user.id },
      select: userResponseSelect,
    });

    if (!found) {
      throw new NotFoundException(`User ${user.id} not found`);
    }

    return found;
  }

  async createUser(user: CreateUserDto): Promise<UserResponse> {
    const passwordHash = await this.hashing.hashPassword(user.password);

    try {
      return await this.prisma.user.create({
        data: {
          email: user.email,
          passwordHash,
        },
        select: userResponseSelect,
      });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        throw new ConflictException(
          `Email ${user.email} is already registered`,
        );
      }
      throw error;
    }
  }
}
