import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Role } from './role.entity.js';
import { Repository } from 'typeorm/browser/repository/Repository.js';
import { User } from '../users/user.entity.js';
import { UsersService } from '../users/users.service.js';
import { AssociationService } from '../association/association.service.js';

@Injectable()
export class RoleService {
  constructor(
    private userService: UsersService,
    private associationsService: AssociationService,
    @InjectRepository(Role)
    private rolesRepository: Repository<Role>,
  ) {}

  async getRole(userId: number, associationId: number): Promise<Role> {
    const role = await this.rolesRepository.findOneBy({
      userId,
      associationId,
    });
    if (!role) {
      throw new NotFoundException(
        `Role for user ID ${userId} and association ID ${associationId} does not exist.`,
      );
    }
    return role;
  }

  async createRole(
    userId: number,
    associationId: number,
    name: string,
  ): Promise<Role> {
    if (await this.roleExists(userId, associationId)) {
      throw new ConflictException(
        `Role for user ID ${userId} and association ID ${associationId} already exists.`,
      );
    }
    await this.userService.getById(userId);
    await this.associationsService.getById(associationId);
    const newRole = this.rolesRepository.create({
      userId,
      associationId,
      name,
    });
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

  async updateRole(
    userId: number,
    associationId: number,
    name: string,
  ): Promise<Role> {
    const role = await this.getRole(userId, associationId);
    role.name = name;
    return this.rolesRepository.save(role);
  }

  async deleteRole(userId: number, associationId: number): Promise<void> {
    const role = await this.getRole(userId, associationId);
    if (!role) {
      throw new Error(
        `Role for user ID ${userId} and association ID ${associationId} does not exist.`,
      );
    }
    await this.rolesRepository.remove(role);
  }

  private async roleExists(
    userId: number,
    associationId: number,
  ): Promise<boolean> {
    const role = await this.rolesRepository.findOneBy({
      userId,
      associationId,
    });
    if (role) {
      return true;
    }
    return false;
  }
}
