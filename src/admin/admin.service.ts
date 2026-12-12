import { Injectable, Logger, OnApplicationBootstrap } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { Admin } from './admin.entity.js';

@Injectable()
export class AdminService implements OnApplicationBootstrap {
  private readonly logger = new Logger(AdminService.name);

  constructor(
    @InjectRepository(Admin)
    private readonly adminsRepository: Repository<Admin>,
    private readonly config: ConfigService,
  ) {}

  async onApplicationBootstrap(): Promise<void> {
    const username = this.config.get<string>('ADMIN_USERNAME')?.trim();
    const password = this.config.get<string>('ADMIN_PASSWORD');
    if (!username || !password) {
      if ((await this.adminsRepository.count()) === 0) {
        this.logger.warn('No administrator account: set ADMIN_USERNAME and ADMIN_PASSWORD in .env to create one.');
      }
      return;
    }
    if (await this.adminsRepository.findOneBy({ username })) {
      return;
    }
    await this.create(username, password);
    this.logger.log(`Administrator account "${username}" created.`);
  }

  async create(username: string, password: string): Promise<Admin> {
    const admin = this.adminsRepository.create({
      username,
      password: await bcrypt.hash(password, 10),
    });
    return this.adminsRepository.save(admin);
  }

  async validate(username: string, password: string): Promise<Admin | undefined> {
    const admin = await this.adminsRepository.findOneBy({ username });
    if (admin && (await bcrypt.compare(password, admin.password))) {
      return admin;
    }
    return undefined;
  }
}
