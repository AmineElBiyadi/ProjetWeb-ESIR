import { ConflictException, ForbiddenException, HttpException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Like, Repository } from 'typeorm';
import { User } from './user.entity.js';
import * as bcrypt from 'bcrypt';
import { randomBytes } from 'node:crypto';
import { Role } from '../role/role.entity.js';
import { Association } from '../association/association.entity.js';
import { UserSummary } from './user-summary.dto.js';


@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private usersRepository: Repository<User>,
    @InjectRepository(Role)
    private rolesRepository: Repository<Role>,
    @InjectRepository(Association)
    private associationsRepository: Repository<Association>,
  ) {}

  getAll(): Promise<User[] | null> {
    return this.usersRepository.find();
  }

  async search(query: string): Promise<UserSummary[]> {
    const text = query.trim();
    if (!text) {
      return [];
    }
    const conditions: object[] = [
      { lastname: Like(`%${text}%`) },
      { firstname: Like(`%${text}%`) },
    ];
    if (/^\d+$/.test(text)) {
      conditions.push({ id: Number(text) });
    }
    const users = await this.usersRepository.find({
      where: conditions,
      order: { lastname: 'ASC', firstname: 'ASC' },
      take: 20,
    });
    return users.map(({ id, lastname, firstname }) => ({ id, lastname, firstname }));
  }

  async getById(id: number): Promise<User> {
    const user = await this.usersRepository.findOneBy({ id });
    if (!user) {
      throw new HttpException('User not found', 404);
    }
    return user;
  }

  async create(
    lastname: string,
    firstname: string,
    age: number,
    password?: string,
  ): Promise<User> {
    const saltOrRounds = 10;
    const passwordToHash = password ?? randomBytes(32).toString('base64url');
    const hash = await bcrypt.hash(passwordToHash, saltOrRounds);
    const newUser = this.usersRepository.create({
      lastname,
      firstname,
      age,
      password: hash,
    });
    return this.usersRepository.save(newUser);
  }

  async getRoles(id: number): Promise<Role[]> {
    await this.getById(id);
    return this.rolesRepository.find({ where: { userId: id } });
  }

  async update(
    id: number,
    lastname: string,
    firstname: string,
    age: number,
  ): Promise<User> {
    const user = await this.usersRepository.findOneBy({ id });
    if (!user) {
      throw new HttpException('User not found', 404);
    }
    user.lastname = lastname ? lastname : user.lastname;
    user.firstname = firstname ? firstname : user.firstname;
    user.age = age ? age : user.age;

    return this.usersRepository.save(user);
  }

  async updatePassword(id: number, currentPassword: string, newPassword: string): Promise<User> {
    const user = await this.usersRepository.findOneBy({ id });
    if (!user) {
      throw new HttpException('User not found', 404);
    }
    if (!(await bcrypt.compare(currentPassword, user.password))) {
      throw new ForbiddenException('Current password is incorrect.');
    }
    user.password = await bcrypt.hash(newPassword, 10);
    return this.usersRepository.save(user);
  }

  /** Sets a new password without checking the current one (administrators only). */
  async resetPassword(id: number, newPassword: string): Promise<User> {
    const user = await this.getById(id);
    user.password = await bcrypt.hash(newPassword, 10);
    return this.usersRepository.save(user);
  }

  async delete(id: number) {
    const owned = await this.associationsRepository.countBy({ ownerId: id });
    if (owned > 0) {
      throw new ConflictException(
        'This user presides an association: transfer the presidency or delete the association first.',
      );
    }
    const result = await this.usersRepository.delete({ id });
    if (result.affected === 0) {
      throw new HttpException('User not found', 404);
    }
    return result;
  }

}
