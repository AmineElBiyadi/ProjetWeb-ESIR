import { Module } from '@nestjs/common';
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

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRoot({
      type: 'better-sqlite3',
      database: 'mydatabase.db',
      entities: [User, Association, Role, Minute, Admin],
      synchronize: true,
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
