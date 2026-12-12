import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { User } from '../users/user.entity.js';
import { UsersService } from '../users/users.service.js';
import { AdminService } from '../admin/admin.service.js';

@Injectable()
export class AuthService {
  constructor(
    private service: UsersService,
    private adminService: AdminService,
    private jwtService: JwtService,
  ) {}

  public async validateUser(userId: number, password: string): Promise<User | undefined> {
    const user = await this.service.getById(userId).catch(() => undefined);
    if (user && (await bcrypt.compare(password, user.password))) {
      return user;
    }
    return undefined;
  }

  async login(user: { id: number }) {
    return {
      access_token: this.jwtService.sign({ username: user.id, role: 'user' }),
    };
  }

  async loginAdmin(username: string, password: string) {
    const admin = await this.adminService.validate(username, password);
    if (!admin) {
      throw new UnauthorizedException();
    }
    return {
      access_token: this.jwtService.sign({ username: admin.id, role: 'admin' }),
    };
  }
}
