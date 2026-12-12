import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { BadRequestException, ConflictException, ForbiddenException } from '@nestjs/common';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { AssociationService } from './association.service.js';
import { Association } from './association.entity.js';
import { UsersService } from '../users/users.service.js';
import { User } from '../users/user.entity.js';
import { Role } from '../role/role.entity.js';

const president = { id: 2, isAdmin: false };
const member = { id: 3, isAdmin: false };
const outsider = { id: 9, isAdmin: false };
const admin = { id: 2, isAdmin: true };

function makeUser(id: number): User {
  return Object.assign(new User(), { id, lastname: `L${id}`, firstname: `F${id}`, age: 20 + id });
}

function makeClub(): Association {
  return Object.assign(new Association(), {
    id: 1,
    name: 'Club',
    ownerId: 2,
    users: [makeUser(2), makeUser(3)],
    roles: [],
  });
}

describe('AssociationService', () => {
  let service: AssociationService;
  let usersService: { getById: ReturnType<typeof vi.fn> };
  let repository: Record<string, ReturnType<typeof vi.fn>>;
  let rolesRepository: { delete: ReturnType<typeof vi.fn> };

  beforeEach(async () => {
    usersService = { getById: vi.fn(async (id: number) => makeUser(id)) };
    repository = {
      find: vi.fn(),
      findOne: vi.fn(),
      create: vi.fn((value) => Object.assign(new Association(), value)),
      save: vi.fn(async (value) => Object.assign(value, { id: value.id ?? 1 })),
      delete: vi.fn().mockResolvedValue({ affected: 1, raw: [] }),
    };
    rolesRepository = { delete: vi.fn() };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AssociationService,
        { provide: UsersService, useValue: usersService },
        { provide: getRepositoryToken(Association), useValue: repository },
        { provide: getRepositoryToken(Role), useValue: rolesRepository },
      ],
    }).compile();

    service = module.get<AssociationService>(AssociationService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('returns all associations with their roles', async () => {
    repository.find.mockResolvedValue([makeClub()]);

    await expect(service.getAll()).resolves.toHaveLength(1);
    expect(repository.find).toHaveBeenCalledWith({ relations: { roles: true } });
  });

  it('throws 404 when the association does not exist', async () => {
    repository.findOne.mockResolvedValue(null);

    await expect(service.getById(99)).rejects.toMatchObject({ status: 404 });
  });

  it('creates an association whose creator is president and member', async () => {
    const association = await service.create('Club', [3, 2], 2);

    expect(association.ownerId).toBe(2);
    expect(association.users.map((user) => user.id)).toEqual([2, 3]);
  });

  it('lets the president update the name and members, and removes the roles of removed members', async () => {
    const club = makeClub();
    repository.findOne.mockResolvedValue(club);

    await service.update(1, 'New name', [4], president);

    expect(club.name).toBe('New name');
    expect(club.users.map((user) => user.id)).toEqual([2, 4]);
    expect(rolesRepository.delete).toHaveBeenCalledWith(expect.objectContaining({ associationId: 1 }));
  });

  it('lets an administrator update any association', async () => {
    repository.findOne.mockResolvedValue(makeClub());

    await expect(service.update(1, 'New name', [3], admin)).resolves.toBeDefined();
  });

  it('refuses updates from a simple member', async () => {
    repository.findOne.mockResolvedValue(makeClub());

    await expect(service.update(1, 'New name', [3], member)).rejects.toBeInstanceOf(ForbiddenException);
    expect(repository.save).not.toHaveBeenCalled();
  });

  it('does not treat an administrator with the same id as the president', () => {
    const club = makeClub();

    expect(service.isOwner(club, admin)).toBe(false);
    expect(service.isMember(club, admin)).toBe(false);
    expect(service.canManage(club, admin)).toBe(true);
  });

  it('lets only the president or an administrator delete', async () => {
    repository.findOne.mockResolvedValue(makeClub());

    await expect(service.delete(1, member)).rejects.toBeInstanceOf(ForbiddenException);
    await expect(service.delete(1, president)).resolves.toEqual({ affected: 1, raw: [] });
    expect(repository.delete).toHaveBeenCalledWith({ id: 1 });
  });

  it('lets a user join an association', async () => {
    const club = makeClub();
    repository.findOne.mockResolvedValue(club);

    await service.join(1, outsider);

    expect(club.users.map((user) => user.id)).toContain(9);
  });

  it('refuses to join twice', async () => {
    repository.findOne.mockResolvedValue(makeClub());

    await expect(service.join(1, member)).rejects.toBeInstanceOf(ConflictException);
  });

  it('lets a member leave and removes their role', async () => {
    const club = makeClub();
    repository.findOne.mockResolvedValue(club);

    await service.leave(1, member);

    expect(club.users.map((user) => user.id)).toEqual([2]);
    expect(rolesRepository.delete).toHaveBeenCalled();
  });

  it('refuses to let the president leave', async () => {
    repository.findOne.mockResolvedValue(makeClub());

    await expect(service.leave(1, president)).rejects.toBeInstanceOf(ConflictException);
  });

  it('transfers the presidency to a member', async () => {
    const club = makeClub();
    repository.findOne.mockResolvedValue(club);

    await service.transferOwnership(1, 3, president);

    expect(club.ownerId).toBe(3);
  });

  it('refuses to transfer the presidency to a non-member', async () => {
    repository.findOne.mockResolvedValue(makeClub());

    await expect(service.transferOwnership(1, 9, president)).rejects.toBeInstanceOf(BadRequestException);
  });

  it('refuses a transfer requested by a simple member', async () => {
    repository.findOne.mockResolvedValue(makeClub());

    await expect(service.transferOwnership(1, 3, member)).rejects.toBeInstanceOf(ForbiddenException);
  });

  it('maps the president, members and roles into the DTO', () => {
    const club = makeClub();
    club.roles = [Object.assign(new Role(), { userId: 3, associationId: 1, name: 'Treasurer' })];

    expect(service.toDTO(club)).toEqual({
      id: 1,
      name: 'Club',
      owner: { id: 2, name: 'L2', firstname: 'F2' },
      members: [
        { id: 2, name: 'L2', firstname: 'F2', age: 22, role: 'President' },
        { id: 3, name: 'L3', firstname: 'F3', age: 23, role: 'Treasurer' },
      ],
    });
  });
});
