import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  JoinTable,
  ManyToMany,
  OneToMany,
} from 'typeorm';
import type { Relation } from 'typeorm';
import { Association } from '../association/association.entity.js';
import { ApiProperty } from '@nestjs/swagger';
import { Role } from '../role/role.entity.js';
import { Minute } from '../minutes/minute.entity.js';

@Entity()
export class User {
  @ApiProperty({
    description: 'The user ID',
    example: 1,
    type: Number,
    readOnly: true,
  })
  @PrimaryGeneratedColumn()
  id: number;

  @ApiProperty({
    description: "The user's last name",
    example: 'Mohamed',
    type: String,
  })
  @Column()
  lastname: string;

  @ApiProperty({
    description: "The user's first name",
    example: 'Amine',
    type: String,
  })
  @Column()
  firstname: string;

  @ApiProperty({
    description: "The user's age",
    example: 30,
    type: Number,
  })
  @Column()
  age: number;

  @ManyToMany(() => Association, (association) => association.users)
  @JoinTable()
  associations: Association[];

  @ApiProperty({
    description: "The user's password",
    example: 'password123',
    type: String,
  })
  @Column()
  password: string;

  @ApiProperty({
    description: 'Roles belonging to this user',
    type: () => Role,
    isArray: true,
  })
  @OneToMany(() => Role, (role) => role.user)
  roles: Role[];

  @ManyToMany(() => Minute, (minute) => minute.voters)
  minutes: Relation<Minute[]>;

  toJSON() {
    const { password: _password, ...publicFields } = this;
    return publicFields;
  }
}
