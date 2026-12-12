import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { BadRequestException, ConflictException, ForbiddenException } from '@nestjs/common';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { RoleService, isPresidentRole } from './role.service.js';
import { Role } from './role.entity.js';
import { AssociationService } from '../association/association.service.js';

const president = { id: 2, isAdmin: false };
const member = { id: 3, isAdmin: false };

describe('RoleService', () => {
  let service: RoleService;
  let repository: Record<string, ReturnType<typeof vi.fn>>;
  let associationService: { getById: ReturnType<typeof vi.fn>; assertCanManage: ReturnType<typeof vi.fn> };
  const club = { id: 1, ownerId: 2, users: [{ id: 2 }, { id: 3 }] };

  beforeEach(async () => {
    repository = {
      find: vi.fn(),
      findOneBy: vi.fn().mockResolvedValue(null),
      create: vi.fn((value) => value),
      save: vi.fn(async (value) => value),
      remove: vi.fn(),
    };
    associationService = {
      getById: vi.fn().mockResolvedValue(club),
      assertCanManage: vi.fn((_association, actor) => {
        if (actor.id !== 2) throw new ForbiddenException();
      }),
    };
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        RoleService,
        { provide: getRepositoryToken(Role), useValue: repository },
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
      { userId: 1, name: 'member', user: { id: 1 } },
    ]);

    await expect(service.getUsersByRole('member')).resolves.toEqual([user]);
  });

  it('lets the president give a role to a member', async () => {
    await expect(service.createRole(3, 1, ' Treasurer ', president)).resolves.toEqual({
      userId: 3,
      associationId: 1,
      name: 'Treasurer',
    });
  });

  it('refuses roles given by someone who does not manage the association', async () => {
    await expect(service.createRole(3, 1, 'Treasurer', member)).rejects.toBeInstanceOf(ForbiddenException);
    expect(repository.save).not.toHaveBeenCalled();
  });

  it('refuses roles for non-members, for the president, and the "President" name', async () => {
    await expect(service.createRole(9, 1, 'Treasurer', president)).rejects.toBeInstanceOf(BadRequestException);
    await expect(service.createRole(2, 1, 'Treasurer', president)).rejects.toBeInstanceOf(BadRequestException);
    await expect(service.createRole(3, 1, 'Président', president)).rejects.toBeInstanceOf(BadRequestException);
  });

  it('rejects a duplicate role for the same user and association', async () => {
    repository.findOneBy.mockResolvedValue({ userId: 3, associationId: 1, name: 'member' });

    await expect(service.createRole(3, 1, 'Secretary', president)).rejects.toBeInstanceOf(ConflictException);
  });

  it('lets the president remove a role', async () => {
    repository.findOneBy.mockResolvedValue({ userId: 3, associationId: 1, name: 'Treasurer' });

    await service.deleteRole(3, 1, president);

    expect(repository.remove).toHaveBeenCalled();
  });

  it('recognises the president role name in any case or accent', () => {
    expect(isPresidentRole('president')).toBe(true);
    expect(isPresidentRole(' PRÉSIDENT ')).toBe(true);
    expect(isPresidentRole('Vice-president')).toBe(false);
  });
});
