import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  ManyToMany,
  ManyToOne,
  OneToMany,
  JoinColumn,
} from 'typeorm';
import type { Relation } from 'typeorm';
import { User } from '../users/user.entity.js';
import { ApiProperty } from '@nestjs/swagger';
import { Role } from '../role/role.entity.js';
import { Minute } from '../minutes/minute.entity.js';

@Entity()
export class Association {
  @ApiProperty({
    description: 'The association ID',
    example: 1,
    type: Number,
    readOnly: true,
  })
  @PrimaryGeneratedColumn()
  id: number;

  @ApiProperty({
    description: 'The association name',
    example: 'Association RAHMA',
    type: String,
  })
  @Column()
  name: string;

  @ApiProperty({
    description: 'Users belonging to this association',
    type: () => User,
    isArray: true,
  })
  @ManyToMany(() => User, (user) => user.associations, { eager: true })
  users: User[];

  @ApiProperty({
    description: 'The ID of the user who owns (presides) the association',
    example: 1,
    type: Number,
    nullable: true,
  })
  @Column({ type: 'integer', nullable: true })
  ownerId: number | null;

  @ManyToOne(() => User, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'ownerId' })
  owner: Relation<User> | null;

  @ApiProperty({
    description: 'Roles belonging to this association',
    type: () => Role,
    isArray: true,
  })
  @OneToMany(() => Role, (role) => role.association)
  roles: Role[];

  @OneToMany(() => Minute, (minute) => minute.association)
  minutes: Relation<Minute[]>;
}
