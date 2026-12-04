import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AssociationModule } from '../association/association.module.js';
import { UsersModule } from '../users/users.module.js';
import { AssociationMinutesController } from './association-minutes.controller.js';
import { Minute } from './minute.entity.js';
import { MinutesController } from './minutes.controller.js';
import { MinutesService } from './minutes.service.js';

@Module({
  imports: [TypeOrmModule.forFeature([Minute]), AssociationModule, UsersModule],
  controllers: [MinutesController, AssociationMinutesController],
  providers: [MinutesService],
})
export class MinutesModule {}
