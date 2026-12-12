import { Test, TestingModule } from '@nestjs/testing';
import { JwtService } from '@nestjs/jwt';
import { AuthService } from './auth.service.js';
import { UsersService } from '../users/users.service.js';

describe('AuthService', () => {
  let service: AuthService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: UsersService, useValue: { getById: vi.fn() } },
        { provide: JwtService, useValue: { sign: vi.fn().mockReturnValue('token') } },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('login should return an access token containing the user id', async () => {
    const jwt = (service as any).jwtService;
    await expect(service.login({ id: 1 })).resolves.toEqual({ access_token: 'token' });
    expect(jwt.sign).toHaveBeenCalledWith({ username: 1 });
  });
});