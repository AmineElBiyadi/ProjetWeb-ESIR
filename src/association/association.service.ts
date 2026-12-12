import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  HttpException,
  Injectable,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { Association } from './association.entity.js';
import { UsersService } from '../users/users.service.js';
import { User } from '../users/user.entity.js';
import { Role } from '../role/role.entity.js';
import { AssociationsDTO } from './association.dto.js';
import { AuthUser, assertRegularUser } from '../auth/auth-user.js';

@Injectable()
export class AssociationService {
  constructor(
    private service: UsersService,
    @InjectRepository(Association)
    private associationsRepository: Repository<Association>,
    @InjectRepository(Role)
    private rolesRepository: Repository<Role>,
  ) {}

  getAll(): Promise<Association[]> {
    return this.associationsRepository.find({ relations: { roles: true } });
  }

  async getById(id: number): Promise<Association> {
    const association = await this.associationsRepository.findOne({
      where: { id },
      relations: { roles: true },
    });
    if (!association) {
      throw new HttpException('Association not found', 404);
    }
    return association;
  }

  toDTO(association: Association): AssociationsDTO {
    const users = association.users ?? [];
    const owner = users.find((user) => user.id === association.ownerId);
    return {
      id: association.id,
      name: association.name,
      owner: owner
        ? { id: owner.id, name: owner.lastname, firstname: owner.firstname }
        : null,
      members: users.map((user) => ({
        id: user.id,
        name: user.lastname,
        firstname: user.firstname,
        age: user.age,
        role:
          user.id === association.ownerId
            ? 'President'
            : (association.roles?.find((role) => role.userId === user.id)?.name ?? ''),
      })),
    };
  }

  isOwner(association: Association, actor: AuthUser): boolean {
    return !actor.isAdmin && association.ownerId === actor.id;
  }

  isMember(association: Association, actor: AuthUser): boolean {
    return !actor.isAdmin && (association.users ?? []).some((user) => user.id === actor.id);
  }

  canManage(association: Association, actor: AuthUser): boolean {
    return actor.isAdmin || this.isOwner(association, actor);
  }

  assertCanManage(association: Association, actor: AuthUser): void {
    if (!this.canManage(association, actor)) {
      throw new ForbiddenException('Only the president of the association or an administrator can do this.');
    }
  }

  assertCanSeeDetails(association: Association, actor: AuthUser): void {
    if (!actor.isAdmin && !this.isMember(association, actor)) {
      throw new ForbiddenException('Only the members of the association can see this.');
    }
  }

  async create(name: string, idUsers: number[] = [], ownerId?: number): Promise<Association> {
    const ids = ownerId === undefined ? idUsers : [ownerId, ...idUsers];
    const users: User[] = await this.findUsers(ids);
    const newAssociation = this.associationsRepository.create({
      name,
      users,
      ownerId: ownerId ?? null,
    });
    return this.associationsRepository.save(newAssociation);
  }

  async update(id: number, name: string, idUsers: number[], actor: AuthUser) {
    const association = await this.getById(id);
    this.assertCanManage(association, actor);
    const ids = association.ownerId === null ? idUsers : [association.ownerId, ...idUsers];
    const users: User[] = await this.findUsers(ids);
    const removedIds = association.users
      .map((user) => user.id)
      .filter((userId) => !users.some((user) => user.id === userId));
    association.name = name ? name : association.name;
    association.users = users;
    const saved = await this.associationsRepository.save(association);
    await this.removeRoles(id, removedIds);
    return this.getById(saved.id);
  }

  async join(id: number, actor: AuthUser): Promise<Association> {
    assertRegularUser(actor);
    const association = await this.getById(id);
    if (this.isMember(association, actor)) {
      throw new ConflictException('You are already a member of this association.');
    }
    association.users = [...association.users, await this.service.getById(actor.id)];
    await this.associationsRepository.save(association);
    return this.getById(id);
  }

  async leave(id: number, actor: AuthUser): Promise<Association> {
    assertRegularUser(actor);
    const association = await this.getById(id);
    if (!this.isMember(association, actor)) {
      throw new BadRequestException('You are not a member of this association.');
    }
    if (this.isOwner(association, actor)) {
      throw new ConflictException(
        'The president cannot leave: transfer the presidency or delete the association first.',
      );
    }
    association.users = association.users.filter((user) => user.id !== actor.id);
    await this.associationsRepository.save(association);
    await this.removeRoles(id, [actor.id]);
    return this.getById(id);
  }

  async transferOwnership(id: number, newOwnerId: number, actor: AuthUser): Promise<Association> {
    const association = await this.getById(id);
    this.assertCanManage(association, actor);
    if (!association.users.some((user) => user.id === newOwnerId)) {
      throw new BadRequestException('The new president must be a member of the association.');
    }
    association.ownerId = newOwnerId;
    await this.associationsRepository.save(association);
    await this.removeRoles(id, [newOwnerId]);
    return this.getById(id);
  }

  async delete(id: number, actor: AuthUser) {
    const association = await this.getById(id);
    this.assertCanManage(association, actor);
    return this.associationsRepository.delete({ id });
  }

  async getMembers(id: number): Promise<User[] | undefined> {
    const association = await this.getById(id);
    return association.users;
  }

  private async removeRoles(associationId: number, userIds: number[]): Promise<void> {
    if (userIds.length > 0) {
      await this.rolesRepository.delete({ associationId, userId: In(userIds) });
    }
  }

  private async findUsers(ids: number[]): Promise<User[]> {
    const users: User[] = [];
    for (const userId of new Set(ids)) {
      users.push(await this.service.getById(userId));
    }
    return users;
  }
}
