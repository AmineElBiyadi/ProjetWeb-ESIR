import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcrypt';
import { AdminService } from './admin.service.js';
import { Admin } from './admin.entity.js';

describe('AdminService', () => {
  let service: AdminService;
  let repository: Record<string, ReturnType<typeof vi.fn>>;
  let env: Record<string, string>;

  beforeEach(async () => {
    env = { ADMIN_USERNAME: 'admin', ADMIN_PASSWORD: 'secret123' };
    repository = {
      count: vi.fn().mockResolvedValue(0),
      findOneBy: vi.fn().mockResolvedValue(null),
      create: vi.fn((value) => Object.assign(new Admin(), value)),
      save: vi.fn(async (value) => value),
    };
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AdminService,
        { provide: getRepositoryToken(Admin), useValue: repository },
        { provide: ConfigService, useValue: { get: (key: string) => env[key] } },
      ],
    }).compile();

    service = module.get<AdminService>(AdminService);
  });

  it('creates the administrator from .env with a hashed password', async () => {
    await service.onApplicationBootstrap();

    const saved = repository.save.mock.calls[0][0];
    expect(saved.username).toBe('admin');
    expect(await bcrypt.compare('secret123', saved.password)).toBe(true);
  });

  it('does not create the administrator twice', async () => {
    repository.findOneBy.mockResolvedValue(new Admin());

    await service.onApplicationBootstrap();

    expect(repository.save).not.toHaveBeenCalled();
  });

  it('creates nothing when .env has no administrator', async () => {
    env = {};

    await service.onApplicationBootstrap();

    expect(repository.save).not.toHaveBeenCalled();
  });

  it('validates the administrator password', async () => {
    const admin = Object.assign(new Admin(), { id: 1, username: 'admin', password: await bcrypt.hash('secret123', 4) });
    repository.findOneBy.mockResolvedValue(admin);

    await expect(service.validate('admin', 'secret123')).resolves.toBe(admin);
    await expect(service.validate('admin', 'wrong')).resolves.toBeUndefined();
  });

  it('never serialises the password hash', () => {
    const admin = Object.assign(new Admin(), { id: 1, username: 'admin', password: 'hash' });

    expect(JSON.parse(JSON.stringify(admin))).toEqual({ id: 1, username: 'admin' });
  });
});
