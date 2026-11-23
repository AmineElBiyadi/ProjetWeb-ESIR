import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { User } from '../users/user.entity.js';
import { UsersService } from '../users/users.service.js';
import { InjectRepository } from '@nestjs/typeorm';
import { Association } from '../association/association.entity.js';
import { Repository } from 'typeorm/repository/Repository.js';
import * as bcrypt from 'bcrypt';

@Injectable()
export class AuthService {
    constructor(private service: UsersService, private jwtService: JwtService
    ) {}

    public async validateUser(userId: number, password: string) : Promise<User | undefined> {
        const user = await this.service.getById(userId);
        if (user && await bcrypt.compare(password, user.password)) {
            return user;
        }
        return undefined;
    }   
    
    async login(user: any) {
    const payload = { username: user.id };
    return {
        access_token: this.jwtService.sign(payload),
    };
}
}
