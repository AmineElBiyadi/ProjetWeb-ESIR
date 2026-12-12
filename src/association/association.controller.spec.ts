import { ForbiddenException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import type { TestingModule } from '@nestjs/testing';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { AssociationController } from './association.controller.js';
import { AssociationService } from './association.service.js';
import { Association } from './association.entity.js';
import { User } from '../users/user.entity.js';

const user = { id: 2, isAdmin: false };
const admin = { id: 1, isAdmin: true };

describe('AssociationController', () => {
  let controller: AssociationController;
  let service: Record<string, ReturnType<typeof vi.fn>>;
  const club = Object.assign(new Association(), { id: 1, name: 'Club', users: [] });

  beforeEach(async () => {
    service = {
      getAll: vi.fn(),
      getById: vi.fn().mockResolvedValue(club),
      toDTO: vi.fn((association) => ({ name: association.name, members: [] })),
      create: vi.fn().mockResolvedValue(club),
      update: vi.fn().mockResolvedValue(club),
      delete: vi.fn(),
      getMembers: vi.fn(),
      join: vi.fn().mockResolvedValue(club),
      leave: vi.fn().mockResolvedValue(club),
      transferOwnership: vi.fn().mockResolvedValue(club),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [AssociationController],
      providers: [{ provide: AssociationService, useValue: service }],
    }).compile();

    controller = module.get<AssociationController>(AssociationController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('returns all associations as DTOs', async () => {
    service.getAll.mockResolvedValue([club]);

    await expect(controller.getAllAssociations()).resolves.toEqual([{ name: 'Club', members: [] }]);
  });

  it('returns one association', async () => {
    await expect(controller.getById(1)).resolves.toEqual({ name: 'Club', members: [] });
    expect(service.getById).toHaveBeenCalledWith(1);
  });

  it('creates an association owned by the logged-in user', async () => {
    await controller.createAssociation({ name: 'Club', idUsers: [3] }, user);

    expect(service.create).toHaveBeenCalledWith('Club', [3], 2);
  });

  it('refuses to let an administrator create an association', async () => {
    await expect(controller.createAssociation({ name: 'Club', idUsers: [] }, admin)).rejects.toBeInstanceOf(
      ForbiddenException,
    );
    expect(service.create).not.toHaveBeenCalled();
  });

  it('passes the logged-in user to update, delete, join, leave and transfer', async () => {
    await controller.updateAssociation(1, { name: 'New', idUsers: [4] }, user);
    await controller.deleteAssociation(1, user);
    await controller.join(1, user);
    await controller.leave(1, user);
    await controller.transferOwnership(1, { userId: 4 }, user);

    expect(service.update).toHaveBeenCalledWith(1, 'New', [4], user);
    expect(service.delete).toHaveBeenCalledWith(1, user);
    expect(service.join).toHaveBeenCalledWith(1, user);
    expect(service.leave).toHaveBeenCalledWith(1, user);
    expect(service.transferOwnership).toHaveBeenCalledWith(1, 4, user);
  });

  it('returns the association members', async () => {
    const members = [Object.assign(new User(), { id: 2, firstname: 'John', lastname: 'Doe', age: 23 })];
    service.getMembers.mockResolvedValue(members);

    await expect(controller.getMembers(1)).resolves.toEqual(members);
  });
});
