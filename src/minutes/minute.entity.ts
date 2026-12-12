import { ApiProperty } from '@nestjs/swagger';
import {
  Column,
  Entity,
  JoinColumn,
  JoinTable,
  ManyToMany,
  ManyToOne,
  PrimaryGeneratedColumn,
  RelationId,
} from 'typeorm';
import type { Relation } from 'typeorm';
import { Association } from '../association/association.entity.js';
import { User } from '../users/user.entity.js';

@Entity()
export class Minute {
  @ApiProperty({ description: 'The minute ID', example: 1, readOnly: true })
  @PrimaryGeneratedColumn()
  id: number;

  @ApiProperty({
    description: 'The content of the minute',
    example: 'Accepted motions from the general assembly',
  })
  @Column('text')
  content: string;

  @ApiProperty({
    description: 'The assembly date',
    example: '12/12/2021',
  })
  @Column()
  date: string;

  @ManyToOne(() => Association, (association) => association.minutes, {nullable: false, onDelete: 'CASCADE'})
  @JoinColumn({ name: 'associationId' })
  association: Relation<Association>;

  @ApiProperty({ description: 'The association ID', example: 1 })
  @RelationId((minute: Minute) => minute.association)
  associationId: number;

  @ApiProperty({
    description: 'Users who voted at the assembly',
    type: () => User,
    isArray: true,
  })
  @ManyToMany(() => User, (user) => user.minutes)
  @JoinTable()
  voters: Relation<User[]>;
}
