import { BadRequestException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { AssociationMinutesController } from './association-minutes.controller.js';
import { MinutesService } from './minutes.service.js';

describe('AssociationMinutesController', () => {
  let controller: AssociationMinutesController;
  const minutesService = { getByAssociation: vi.fn() };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [AssociationMinutesController],
      providers: [{ provide: MinutesService, useValue: minutesService }],
    }).compile();

    controller = module.get<AssociationMinutesController>(
      AssociationMinutesController,
    );
    minutesService.getByAssociation.mockReset();
  });

  it('sorts association minutes by date in descending order', async () => {
    const earlier = { id: 1, date: '12/12/2021' };
    const later = { id: 2, date: '25/12/2021' };
    minutesService.getByAssociation.mockResolvedValue([earlier, later]);

    await expect(
      controller.getAssociationMinutes(1, 'date', 'DESC', { id: 2, isAdmin: false }),
    ).resolves.toEqual([later, earlier]);
  });

  it('rejects unsupported sort fields', async () => {
    await expect(
      controller.getAssociationMinutes(1, 'content', 'ASC', { id: 2, isAdmin: false }),
    ).rejects.toBeInstanceOf(BadRequestException);
    expect(minutesService.getByAssociation).not.toHaveBeenCalled();
  });
});
