import { Body, Controller, Get, Param, Post, Query } from '@nestjs/common';
import { UsersService } from './users.service.js';
import { CreateUserDto, UserParamsDto } from './dto/create-user.dto.js';
import { ListUsersQueryDto } from './dto/get-user.dto.js';

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get()
  findAll(@Query() query: ListUsersQueryDto) {
    return this.usersService.findAll(query.page, query.limit);
  }

  @Get(':id')
  findUser(@Param() user: UserParamsDto) {
    return this.usersService.find(user);
  }

  @Post()
  createUser(@Body() user: CreateUserDto) {
    return this.usersService.createUser(user);
  }
}
