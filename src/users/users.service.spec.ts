import { ConflictException, NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { Prisma } from '../generated/prisma/client.js';
import { HashingService } from '../hashing/hashing.service.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { UsersService } from './users.service.js';

describe('UsersService', () => {
  let service: UsersService;

  const prisma = {
    user: {
      findMany: vi.fn(),
      findUnique: vi.fn(),
      create: vi.fn(),
      count: vi.fn(),
    },
    $transaction: vi.fn(),
  };

  const hashing = {
    hashPassword: vi.fn(),
  };

  const user = {
    id: 'd07a9049-c978-432a-985b-d8f93de632fc',
    email: 'ada@example.com',
    createdAt: new Date('2026-01-01T00:00:00.000Z'),
    updatedAt: new Date('2026-01-01T00:00:00.000Z'),
  };

  const publicSelect = {
    id: true,
    email: true,
    createdAt: true,
    updatedAt: true,
  };

  beforeEach(async () => {
    vi.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UsersService,
        { provide: PrismaService, useValue: prisma },
        { provide: HashingService, useValue: hashing },
      ],
    }).compile();

    service = module.get<UsersService>(UsersService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('findAll', () => {
    it('returns a page plus pagination metadata', async () => {
      prisma.user.findMany.mockResolvedValue([user]);
      prisma.user.count.mockResolvedValue(1);
      prisma.$transaction.mockResolvedValue([[user], 1]);

      await expect(service.findAll()).resolves.toEqual({
        data: [user],
        meta: { total: 1, page: 1, limit: 10, totalPages: 1 },
      });

      expect(prisma.user.findMany).toHaveBeenCalledWith({
        select: publicSelect,
        skip: 0,
        take: 10,
        orderBy: [{ createdAt: 'asc' }, { id: 'asc' }],
      });
      expect(prisma.user.count).toHaveBeenCalledTimes(1);
    });

    it('computes skip from the requested page', async () => {
      prisma.user.findMany.mockResolvedValue([]);
      prisma.user.count.mockResolvedValue(23);
      prisma.$transaction.mockResolvedValue([[], 23]);

      await expect(service.findAll(2, 5)).resolves.toEqual({
        data: [],
        meta: { total: 23, page: 2, limit: 5, totalPages: 5 },
      });

      expect(prisma.user.findMany).toHaveBeenCalledWith(
        expect.objectContaining({ skip: 5, take: 5 }),
      );
    });

    it('clamps out-of-range page and limit values', async () => {
      prisma.user.findMany.mockResolvedValue([]);
      prisma.user.count.mockResolvedValue(0);
      prisma.$transaction.mockResolvedValue([[], 0]);

      await expect(service.findAll(0, 500)).resolves.toEqual({
        data: [],
        meta: { total: 0, page: 1, limit: 100, totalPages: 0 },
      });

      expect(prisma.user.findMany).toHaveBeenCalledWith(
        expect.objectContaining({ skip: 0, take: 100 }),
      );
    });
  });

  describe('find', () => {
    it('looks the user up by id', async () => {
      prisma.user.findUnique.mockResolvedValue(user);

      await expect(service.find({ id: user.id })).resolves.toEqual(user);
      expect(prisma.user.findUnique).toHaveBeenCalledWith({
        where: { id: user.id },
        select: publicSelect,
      });
    });

    it('throws NotFoundException when the user does not exist', async () => {
      prisma.user.findUnique.mockResolvedValue(null);

      await expect(service.find({ id: user.id })).rejects.toBeInstanceOf(
        NotFoundException,
      );
    });
  });

  describe('createUser', () => {
    const dto = { email: 'ada@example.com', password: 'correct-horse' };

    it('hashes the password and never stores it in plain text', async () => {
      hashing.hashPassword.mockResolvedValue('$argon2id$v=19$hash');
      prisma.user.create.mockResolvedValue(user);

      await expect(service.createUser(dto)).resolves.toEqual(user);

      expect(hashing.hashPassword).toHaveBeenCalledWith(dto.password);
      expect(prisma.user.create).toHaveBeenCalledWith({
        data: { email: dto.email, passwordHash: '$argon2id$v=19$hash' },
        select: publicSelect,
      });
    });

    it('maps a duplicate email (P2002) to ConflictException', async () => {
      hashing.hashPassword.mockResolvedValue('$argon2id$v=19$hash');
      prisma.user.create.mockRejectedValue(
        new Prisma.PrismaClientKnownRequestError('Unique constraint failed', {
          code: 'P2002',
          clientVersion: '7.10.1',
        }),
      );

      await expect(service.createUser(dto)).rejects.toBeInstanceOf(
        ConflictException,
      );
    });

    it('rethrows unrelated database errors', async () => {
      hashing.hashPassword.mockResolvedValue('$argon2id$v=19$hash');
      prisma.user.create.mockRejectedValue(new Error('connection reset'));

      await expect(service.createUser(dto)).rejects.toThrow('connection reset');
    });
  });
});
