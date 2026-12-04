import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AssociationService } from '../association/association.service.js';
import { User } from '../users/user.entity.js';
import { UsersService } from '../users/users.service.js';
import { Minute } from './minute.entity.js';
import { MinuteUpdate } from './minute.update.js';
import { parseMinuteDate } from './minute-date.js';

@Injectable()
export class MinutesService {
  constructor(
    private readonly usersService: UsersService,
    private readonly associationService: AssociationService,
    @InjectRepository(Minute)
    private readonly minutesRepository: Repository<Minute>,
  ) {}

  async create(
    content: string,
    voterIds: number[],
    date: string,
    associationId: number,
  ): Promise<Minute> {
    parseMinuteDate(date);
    const [association, voters] = await Promise.all([
      this.associationService.getById(associationId),
      this.findUsers(voterIds),
    ]);
    const minute = this.minutesRepository.create({
      content,
      date,
      association,
      voters,
    });
    return this.minutesRepository.save(minute);
  }

  async getById(id: number): Promise<Minute> {
    const minute = await this.minutesRepository.findOne({
      where: { id },
      relations: { voters: true },
    });
    if (!minute) {
      throw new NotFoundException('Minute not found');
    }
    return minute;
  }

  async update(id: number, input: MinuteUpdate): Promise<Minute> {
    const minute = await this.getById(id);

    if (input.content !== undefined) {
      minute.content = input.content;
    }
    if (input.date !== undefined) {
      parseMinuteDate(input.date);
      minute.date = input.date;
    }
    if (input.idVoters !== undefined) {
      minute.voters = await this.findUsers(input.idVoters);
    }
    if (input.idAssociation !== undefined) {
      minute.association = await this.associationService.getById(
        input.idAssociation,
      );
    }

    return this.minutesRepository.save(minute);
  }

  async delete(id: number): Promise<void> {
    const result = await this.minutesRepository.delete({ id });
    if (result.affected === 0) {
      throw new NotFoundException('Minute not found');
    }
  }

  async getByAssociation(associationId: number): Promise<Minute[]> {
    await this.associationService.getById(associationId);
    return this.minutesRepository.find({
      where: { association: { id: associationId } },
      relations: { voters: true },
    });
  }

  private async findUsers(ids: number[]): Promise<User[]> {
    return Promise.all(ids.map((id) => this.usersService.getById(id)));
  }
}
