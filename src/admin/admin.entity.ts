import { ApiProperty } from '@nestjs/swagger';
import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity()
export class Admin {
  @ApiProperty({ description: 'The administrator ID', example: 1, readOnly: true })
  @PrimaryGeneratedColumn()
  id: number;

  @ApiProperty({ description: 'The administrator login', example: 'admin' })
  @Column({ unique: true })
  username: string;

  @Column()
  password: string;

  toJSON() {
    const { password: _password, ...publicFields } = this;
    return publicFields;
  }
}
