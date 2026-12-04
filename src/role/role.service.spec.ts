import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { ConflictException } from '@nestjs/common';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { RoleService } from './role.service.js';
import { Role } from './role.entity.js';
import { UsersService } from '../users/users.service.js';
import { AssociationService } from '../association/association.service.js';

describe('RoleService', () => {
  let service: RoleService;
  let repository: {
    find: ReturnType<typeof vi.fn>;
    findOneBy: ReturnType<typeof vi.fn>;
    create: ReturnType<typeof vi.fn>;
    save: ReturnType<typeof vi.fn>;
  };
  let usersService: { getById: ReturnType<typeof vi.fn> };
  let associationService: { getById: ReturnType<typeof vi.fn> };

  beforeEach(async () => {
    repository = {
      find: vi.fn(),
      findOneBy: vi.fn(),
      create: vi.fn(),
      save: vi.fn(),
    };
    usersService = { getById: vi.fn() };
    associationService = { getById: vi.fn() };
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        RoleService,
        { provide: getRepositoryToken(Role), useValue: repository },
        { provide: UsersService, useValue: usersService },
        { provide: AssociationService, useValue: associationService },
      ],
    }).compile();

    service = module.get<RoleService>(RoleService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('returns users with the requested role name', async () => {
    const user = { id: 1 };
    repository.find.mockResolvedValue([
      { userId: 1, name: 'member', user },
      {
        userId: 1,
        name: 'member',
        user: { id: 1 },
      },
    ]);

    await expect(service.getUsersByRole('member')).resolves.toEqual([user]);
    expect(repository.find).toHaveBeenCalledWith({
      where: { name: 'member' },
      relations: { user: true },
    });
  });

  it('creates a role when its user-association pair is unused', async () => {
    const user = { id: 1 };
    const association = { id: 1 };
    const role = { userId: 1, associationId: 1, name: 'member' };
    repository.findOneBy.mockResolvedValue(null);
    usersService.getById.mockResolvedValue(user);
    associationService.getById.mockResolvedValue(association);
    repository.create.mockReturnValue(role);
    repository.save.mockResolvedValue(role);

    await expect(service.createRole(1, 1, 'member')).resolves.toEqual(role);
    expect(repository.save).toHaveBeenCalledWith(role);
  });

  it('rejects a duplicate role for the same user and association', async () => {
    repository.findOneBy.mockResolvedValue({
      userId: 1,
      associationId: 1,
      name: 'member',
    });

    await expect(service.createRole(1, 1, 'president')).rejects.toBeInstanceOf(
      ConflictException,
    );
    expect(repository.save).not.toHaveBeenCalled();
  });
});
