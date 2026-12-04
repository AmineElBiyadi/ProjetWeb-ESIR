import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { NotFoundException } from '@nestjs/common';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { MinutesService } from './minutes.service.js';
import { Minute } from './minute.entity.js';
import { UsersService } from '../users/users.service.js';
import { AssociationService } from '../association/association.service.js';

describe('MinutesService', () => {
  let service: MinutesService;
  let repository: {
    create: ReturnType<typeof vi.fn>;
    save: ReturnType<typeof vi.fn>;
    findOne: ReturnType<typeof vi.fn>;
    delete: ReturnType<typeof vi.fn>;
  };
  let usersService: { getById: ReturnType<typeof vi.fn> };
  let associationService: { getById: ReturnType<typeof vi.fn> };

  beforeEach(async () => {
    repository = {
      create: vi.fn(),
      save: vi.fn(),
      findOne: vi.fn(),
      delete: vi.fn(),
    };
    usersService = { getById: vi.fn() };
    associationService = { getById: vi.fn() };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        MinutesService,
        { provide: getRepositoryToken(Minute), useValue: repository },
        { provide: UsersService, useValue: usersService },
        { provide: AssociationService, useValue: associationService },
      ],
    }).compile();

    service = module.get<MinutesService>(MinutesService);
  });

  it('creates minutes with the requested association and voters', async () => {
    const association = { id: 1 };
    const voters = [{ id: 1 }, { id: 2 }];
    const minute = { id: 1, content: 'Minutes', date: '12/12/2021' };
    associationService.getById.mockResolvedValue(association);
    usersService.getById
      .mockResolvedValueOnce(voters[0])
      .mockResolvedValueOnce(voters[1]);
    repository.create.mockReturnValue(minute);
    repository.save.mockResolvedValue(minute);

    await expect(
      service.create('Minutes', [1, 2], '12/12/2021', 1),
    ).resolves.toEqual(minute);
    expect(repository.create).toHaveBeenCalledWith({
      content: 'Minutes',
      date: '12/12/2021',
      association,
      voters,
    });
  });

  it('returns 404 when minutes do not exist', async () => {
    repository.findOne.mockResolvedValue(null);

    await expect(service.getById(99)).rejects.toBeInstanceOf(NotFoundException);
  });

  it('updates only fields supplied by the caller', async () => {
    const minute = {
      id: 1,
      content: 'Old content',
      date: '12/12/2021',
      voters: [{ id: 1 }],
      association: { id: 1 },
    };
    repository.findOne.mockResolvedValue(minute);
    repository.save.mockImplementation(async (saved: Minute) => saved);

    await expect(
      service.update(1, { content: 'New content' }),
    ).resolves.toMatchObject({
      content: 'New content',
      date: '12/12/2021',
      voters: [{ id: 1 }],
      association: { id: 1 },
    });
  });

  it('returns 404 when deleting minutes that do not exist', async () => {
    repository.delete.mockResolvedValue({ affected: 0 });

    await expect(service.delete(99)).rejects.toBeInstanceOf(NotFoundException);
  });
});
