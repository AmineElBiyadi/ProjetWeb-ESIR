import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { ForbiddenException, NotFoundException } from '@nestjs/common';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { MinutesService } from './minutes.service.js';
import { Minute } from './minute.entity.js';
import { UsersService } from '../users/users.service.js';
import { AssociationService } from '../association/association.service.js';

const president = { id: 2, isAdmin: false };
const outsider = { id: 9, isAdmin: false };

describe('MinutesService', () => {
  let service: MinutesService;
  let repository: Record<string, ReturnType<typeof vi.fn>>;
  let usersService: { getById: ReturnType<typeof vi.fn> };
  let associationService: Record<string, ReturnType<typeof vi.fn>>;
  const association = { id: 1, ownerId: 2 };

  beforeEach(async () => {
    repository = {
      create: vi.fn(),
      save: vi.fn(),
      findOne: vi.fn(),
      find: vi.fn().mockResolvedValue([]),
      delete: vi.fn(),
    };
    usersService = { getById: vi.fn() };
    associationService = {
      getById: vi.fn().mockResolvedValue(association),
      assertCanManage: vi.fn((_association, actor) => {
        if (actor.id !== 2) throw new ForbiddenException();
      }),
      assertCanSeeDetails: vi.fn((_association, actor) => {
        if (actor.id === 9) throw new ForbiddenException();
      }),
    };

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

  it('lets the president create minutes with voters', async () => {
    const voters = [{ id: 1 }, { id: 2 }];
    const minute = { id: 1, content: 'Minutes', date: '12/12/2021' };
    usersService.getById.mockResolvedValueOnce(voters[0]).mockResolvedValueOnce(voters[1]);
    repository.create.mockReturnValue(minute);
    repository.save.mockResolvedValue(minute);

    await expect(service.create('Minutes', [1, 2], '12/12/2021', 1, president)).resolves.toEqual(minute);
    expect(repository.create).toHaveBeenCalledWith({
      content: 'Minutes',
      date: '12/12/2021',
      association,
      voters,
    });
  });

  it('refuses minutes created by someone who does not manage the association', async () => {
    await expect(service.create('Minutes', [], '12/12/2021', 1, outsider)).rejects.toBeInstanceOf(
      ForbiddenException,
    );
    expect(repository.save).not.toHaveBeenCalled();
  });

  it('returns 404 when minutes do not exist', async () => {
    repository.findOne.mockResolvedValue(null);

    await expect(service.getById(99, president)).rejects.toBeInstanceOf(NotFoundException);
  });

  it('hides minutes from non-members', async () => {
    repository.findOne.mockResolvedValue({ id: 1, associationId: 1, voters: [] });

    await expect(service.getById(1, outsider)).rejects.toBeInstanceOf(ForbiddenException);
    await expect(service.getByAssociation(1, outsider)).rejects.toBeInstanceOf(ForbiddenException);
  });

  it('updates only fields supplied by the caller', async () => {
    const minute = {
      id: 1,
      content: 'Old content',
      date: '12/12/2021',
      voters: [{ id: 1 }],
      associationId: 1,
      association: { id: 1 },
    };
    repository.findOne.mockResolvedValue(minute);
    repository.save.mockImplementation(async (saved: Minute) => saved);

    await expect(service.update(1, { content: 'New content' }, president)).resolves.toMatchObject({
      content: 'New content',
      date: '12/12/2021',
      voters: [{ id: 1 }],
    });
  });

  it('returns 404 when deleting minutes that do not exist', async () => {
    repository.findOne.mockResolvedValue(null);

    await expect(service.delete(99, president)).rejects.toBeInstanceOf(NotFoundException);
  });
});
