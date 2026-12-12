import { Module } from '@nestjs/common';
import { createObserveModule } from '@nestjs/observe';
import { UsersModule } from './users/users.module.js';
import { AssociationModule } from './association/association.module.js';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from './users/user.entity.js';
import { Association } from './association/association.entity.js';
import { AuthModule } from './auth/auth.module.js';
import { Role } from './role/role.entity.js';
import { RoleModule } from './role/role.module.js';
import { Minute } from './minutes/minute.entity.js';
import { MinutesModule } from './minutes/minutes.module.js';
import { ConfigModule } from '@nestjs/config';
import { Admin } from './admin/admin.entity.js';
import { AdminModule } from './admin/admin.module.js';

export const { ObserveModule, ObserveInstrument } = createObserveModule();

@Module({
  imports: [
    // Distributed tracing, auto-correlated logs, request/job metrics, error
    // telemetry, alarms, and more — out of the box. Sign up at https://observe.nestjs.com
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRoot({
      type: 'better-sqlite3',
      database: 'mydatabase.db',
      entities: [User, Association, Role, Minute, Admin],
      synchronize: true,
    }),
    ObserveModule.forRoot({
      appKey: 'YOUR_APP_KEY',
      appSecret: 'YOUR_APP_SECRET',
      serviceId: 'projet',
    }),
    AdminModule,
    UsersModule,
    AssociationModule,
    AuthModule,
    RoleModule,
    MinutesModule,
  ],
})
export class AppModule {}
