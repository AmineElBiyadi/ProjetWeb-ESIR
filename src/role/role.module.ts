import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AssociationModule } from '../association/association.module.js';
import { UsersModule } from '../users/users.module.js';
import { RoleController } from './role.controller.js';
import { Role } from './role.entity.js';
import { RoleService } from './role.service.js';

@Module({
  imports: [
    TypeOrmModule.forFeature([Role]),
    UsersModule,
    AssociationModule,
  ],
  controllers: [RoleController],
  providers: [RoleService],
  exports: [RoleService],
})
export class RoleModule {}
