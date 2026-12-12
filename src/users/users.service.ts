import { ForbiddenException, HttpException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './user.entity.js';
import * as bcrypt from 'bcrypt';
import { randomBytes } from 'node:crypto';
import { Role } from '../role/role.entity.js';


@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private usersRepository: Repository<User>,
    @InjectRepository(Role)
    private rolesRepository: Repository<Role>,
  ) {}

  getAll(): Promise<User[] | null> {
    return this.usersRepository.find();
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

  async delete(id: number) {
    const result = await this.usersRepository.delete({ id });
    if (result.affected === 0) {
      throw new HttpException('User not found', 404);
    }
    return result;
  }

}
