import { Test, TestingModule } from '@nestjs/testing';
import { UsersController } from './users.controller.js';
import { UsersService } from './users.service.js';

describe('UsersController', () => {
  let controller: UsersController;

  const usersService = {
    findAll: vi.fn(),
    find: vi.fn(),
    createUser: vi.fn(),
  };

  const user = {
    id: 'd07a9049-c978-432a-985b-d8f93de632fc',
    email: 'ada@example.com',
    createdAt: new Date('2026-01-01T00:00:00.000Z'),
    updatedAt: new Date('2026-01-01T00:00:00.000Z'),
  };

  beforeEach(async () => {
    vi.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      controllers: [UsersController],
      providers: [{ provide: UsersService, useValue: usersService }],
    }).compile();

    controller = module.get<UsersController>(UsersController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('findAll', () => {
    it('passes pagination to the service', async () => {
      const page = {
        data: [user],
        meta: { total: 1, page: 2, limit: 5, totalPages: 1 },
      };
      usersService.findAll.mockResolvedValue(page);

      await expect(controller.findAll({ page: 2, limit: 5 })).resolves.toBe(
        page,
      );
      expect(usersService.findAll).toHaveBeenCalledWith(2, 5);
    });
  });

  describe('findUser', () => {
    it('passes the validated params to the service', async () => {
      usersService.find.mockResolvedValue(user);

      await expect(controller.findUser({ id: user.id })).resolves.toEqual(user);
      expect(usersService.find).toHaveBeenCalledWith({ id: user.id });
    });
  });

  describe('createUser', () => {
    it('passes the validated body to the service', async () => {
      const dto = { email: 'ada@example.com', password: 'correct-horse' };
      usersService.createUser.mockResolvedValue(user);

      await expect(controller.createUser(dto)).resolves.toEqual(user);
      expect(usersService.createUser).toHaveBeenCalledWith(dto);
    });
  });
});
