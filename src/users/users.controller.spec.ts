import { BadRequestException, ForbiddenException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import type { TestingModule } from '@nestjs/testing';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { UsersController } from './users.controller.js';
import { UsersService } from './users.service.js';
import { User } from './user.entity.js';

const john = { id: 1, isAdmin: false };
const jane = { id: 2, isAdmin: false };
const admin = { id: 1, isAdmin: true };

describe('UsersController', () => {
  let controller: UsersController;
  let service: Record<string, ReturnType<typeof vi.fn>>;
  const user = Object.assign(new User(), { id: 1, firstname: 'John', lastname: 'Doe', age: 23 });

  beforeEach(async () => {
    service = {
      getAll: vi.fn().mockResolvedValue([user]),
      search: vi.fn().mockResolvedValue([]),
      getById: vi.fn().mockResolvedValue(user),
      getRoles: vi.fn().mockResolvedValue([]),
      create: vi.fn().mockResolvedValue(user),
      update: vi.fn().mockResolvedValue(user),
      delete: vi.fn().mockResolvedValue({ affected: 1, raw: [] }),
      updatePassword: vi.fn().mockResolvedValue(user),
      resetPassword: vi.fn().mockResolvedValue(user),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [UsersController],
      providers: [{ provide: UsersService, useValue: service }],
    }).compile();

    controller = module.get<UsersController>(UsersController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('lists all users for an administrator only', async () => {
    await expect(controller.getAllUsers(admin)).resolves.toEqual([user]);
    expect(() => controller.getAllUsers(john)).toThrow(ForbiddenException);
  });

  it('searches users for any logged-in user', async () => {
    await controller.search('Doe');

    expect(service.search).toHaveBeenCalledWith('Doe');
  });

  it('shows an account to its owner or an administrator', async () => {
    await expect(controller.getById(1, john)).resolves.toEqual(user);
    await expect(controller.getById(1, admin)).resolves.toEqual(user);
    expect(() => controller.getById(1, jane)).toThrow(ForbiddenException);
    expect(() => controller.getRoles(1, jane)).toThrow(ForbiddenException);
  });

  it('creates a user without being logged in', async () => {
    const input = { lastname: 'Doe', firstname: 'John', age: 23, password: 'password123' };

    await controller.createUser(input);

    expect(service.create).toHaveBeenCalledWith('Doe', 'John', 23, 'password123');
  });

  it('lets a user or an administrator edit the account', async () => {
    const input = { lastname: 'Doe', firstname: 'John', age: 24 };

    await controller.updateUser(1, input, john);
    await controller.updateUser(1, input, admin);
    await expect(controller.updateUser(1, input, jane)).rejects.toBeInstanceOf(ForbiddenException);
    expect(service.update).toHaveBeenCalledTimes(2);
  });

  it('lets a user or an administrator delete the account', async () => {
    await controller.deleteUser(1, john);
    await controller.deleteUser(1, admin);
    expect(() => controller.deleteUser(1, jane)).toThrow(ForbiddenException);
    expect(service.delete).toHaveBeenCalledTimes(2);
  });

  it('lets a user change their own password', async () => {
    await controller.updateUserPassword(1, { currentPassword: 'oldpass123', password: 'newpass123' }, john);

    expect(service.updatePassword).toHaveBeenCalledWith(1, 'oldpass123', 'newpass123');
  });

  it("refuses to change someone else's password", () => {
    const input = { currentPassword: 'x', password: 'hacked123' };

    expect(() => controller.updateUserPassword(2, input, john)).toThrow(ForbiddenException);
    expect(service.updatePassword).not.toHaveBeenCalled();
  });

  it('requires the current password for a user', () => {
    expect(() => controller.updateUserPassword(1, { password: 'newpass123' }, john)).toThrow(BadRequestException);
    expect(service.updatePassword).not.toHaveBeenCalled();
  });

  it('lets an administrator reset any password without the current one', async () => {
    await controller.updateUserPassword(2, { password: 'newpass123' }, admin);

    expect(service.resetPassword).toHaveBeenCalledWith(2, 'newpass123');
    expect(service.updatePassword).not.toHaveBeenCalled();
  });
});
