import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Role } from './role.entity.js';
import { User } from '../users/user.entity.js';
import { AssociationService } from '../association/association.service.js';
import { AuthUser } from '../auth/auth-user.js';

export function isPresidentRole(name: string): boolean {
  return (
    name
      .normalize('NFD')
      .replace(/[̀-ͯ]/g, '')
      .trim()
      .toLowerCase() === 'president'
  );
}

@Injectable()
export class RoleService {
  constructor(
    private associationsService: AssociationService,
    @InjectRepository(Role)
    private rolesRepository: Repository<Role>,
  ) {}

  async getRole(userId: number, associationId: number): Promise<Role> {
    const role = await this.rolesRepository.findOneBy({ userId, associationId });
    if (!role) {
      throw new NotFoundException(
        `Role for user ID ${userId} and association ID ${associationId} does not exist.`,
      );
    }
    return role;
  }

  async createRole(userId: number, associationId: number, name: string, actor: AuthUser): Promise<Role> {
    await this.checkCanAssign(userId, associationId, name, actor);
    if (await this.rolesRepository.findOneBy({ userId, associationId })) {
      throw new ConflictException(
        `Role for user ID ${userId} and association ID ${associationId} already exists.`,
      );
    }
    const newRole = this.rolesRepository.create({ userId, associationId, name: name.trim() });
    return this.rolesRepository.save(newRole);
  }

  async getUsersByRole(name: string): Promise<User[]> {
    const roles = await this.rolesRepository.find({
      where: { name },
      relations: { user: true },
    });
    const users = new Map<number, User>();
    for (const role of roles) {
      if (!users.has(role.user.id)) {
        users.set(role.user.id, role.user);
      }
    }
    return [...users.values()];
  }

  async updateRole(userId: number, associationId: number, name: string, actor: AuthUser): Promise<Role> {
    await this.checkCanAssign(userId, associationId, name, actor);
    const role = await this.getRole(userId, associationId);
    role.name = name.trim();
    return this.rolesRepository.save(role);
  }

  async deleteRole(userId: number, associationId: number, actor: AuthUser): Promise<void> {
    const association = await this.associationsService.getById(associationId);
    this.associationsService.assertCanManage(association, actor);
    const role = await this.getRole(userId, associationId);
    await this.rolesRepository.remove(role);
  }

  private async checkCanAssign(userId: number, associationId: number, name: string, actor: AuthUser) {
    const association = await this.associationsService.getById(associationId);
    this.associationsService.assertCanManage(association, actor);
    if (!association.users.some((user) => user.id === userId)) {
      throw new BadRequestException('Roles can only be given to members of the association.');
    }
    if (userId === association.ownerId) {
      throw new BadRequestException('The president has no other role: transfer the presidency instead.');
    }
    if (isPresidentRole(name)) {
      throw new BadRequestException('"President" is not a role: use the presidency transfer instead.');
    }
  }
}
