import { Test, TestingModule } from '@nestjs/testing';
import { RoleController } from './role.controller.js';
import { RoleService } from './role.service.js';
import { describe, it, expect, vi, beforeEach } from 'vitest';

describe('RoleController', () => {
  let controller: RoleController;
  const roleService = { getUsersByRole: vi.fn() };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [RoleController],
      providers: [{ provide: RoleService, useValue: roleService }],
    }).compile();

    controller = module.get<RoleController>(RoleController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('passes the role name to the service', async () => {
    roleService.getUsersByRole.mockResolvedValue([]);

    await expect(controller.getUsersByRole('member')).resolves.toEqual([]);
    expect(roleService.getUsersByRole).toHaveBeenCalledWith('member');
  });
});
