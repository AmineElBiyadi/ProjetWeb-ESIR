import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UsersModule } from '../users/users.module.js';
import { Association } from './association.entity.js';
import { AssociationController } from './association.controller.js';
import { AssociationService } from './association.service.js';
import { Role } from '../role/role.entity.js';

@Module({
  imports: [TypeOrmModule.forFeature([Association, Role]), UsersModule],
  controllers: [AssociationController],
  providers: [AssociationService],
  exports: [AssociationService],
})
export class AssociationModule {}
