import { Test, TestingModule } from '@nestjs/testing';
import { JwtService } from '@nestjs/jwt';
import { UnauthorizedException } from '@nestjs/common';
import { AuthService } from './auth.service.js';
import { UsersService } from '../users/users.service.js';
import { AdminService } from '../admin/admin.service.js';

describe('AuthService', () => {
  let service: AuthService;
  let jwt: { sign: ReturnType<typeof vi.fn> };
  let adminService: { validate: ReturnType<typeof vi.fn> };

  beforeEach(async () => {
    jwt = { sign: vi.fn().mockReturnValue('token') };
    adminService = { validate: vi.fn() };
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: UsersService, useValue: { getById: vi.fn() } },
        { provide: AdminService, useValue: adminService },
        { provide: JwtService, useValue: jwt },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('login should return a user token containing the user id', async () => {
    await expect(service.login({ id: 1 })).resolves.toEqual({ access_token: 'token' });
    expect(jwt.sign).toHaveBeenCalledWith({ username: 1, role: 'user' });
  });

  it('loginAdmin should return an admin token for valid credentials', async () => {
    adminService.validate.mockResolvedValue({ id: 1, username: 'admin' });

    await expect(service.loginAdmin('admin', 'secret123')).resolves.toEqual({ access_token: 'token' });
    expect(jwt.sign).toHaveBeenCalledWith({ username: 1, role: 'admin' });
  });

  it('loginAdmin should refuse wrong credentials', async () => {
    adminService.validate.mockResolvedValue(undefined);

    await expect(service.loginAdmin('admin', 'wrong')).rejects.toBeInstanceOf(UnauthorizedException);
  });
});
