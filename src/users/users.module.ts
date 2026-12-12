import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UsersController } from './users.controller.js';
import { UsersService } from './users.service.js';
import { User } from './user.entity.js';
import { Role } from '../role/role.entity.js';
import { Association } from '../association/association.entity.js';

@Module({
  imports: [TypeOrmModule.forFeature([User, Role, Association])],
  controllers: [UsersController],
  providers: [UsersService],
  exports: [UsersService],
})
export class UsersModule {}
