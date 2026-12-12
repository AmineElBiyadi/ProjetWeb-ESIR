import { Entity, Column, ManyToOne, PrimaryColumn, JoinColumn } from 'typeorm';
import type { Relation } from 'typeorm';
import { User } from "../users/user.entity.js";
import { ApiProperty } from '@nestjs/swagger';
import { Association } from '../association/association.entity.js';

@Entity()
export class Role {

    @ApiProperty({ 
        description: 'The user ID', 
        example: 1, 
        type: Number, 
    })
    @PrimaryColumn()
    userId: number;

    @ApiProperty({ 
        description: 'The association ID', 
        example: 1, 
        type: Number, 
    })
    @PrimaryColumn()
    associationId: number;

    @ApiProperty({ 
        description: 'The association name', 
        example: 'president', 
        type: String, 
    })
    @Column()
    name: string;

    @ApiProperty({
        description: 'Users belonging to this role',
        type: () => User,
        isArray: true,
    })
    @ManyToOne(() => User, user => user.roles , { onDelete: 'CASCADE' } )
    @JoinColumn({ name: 'userId' })
    user: Relation<User>;

    @ApiProperty({
        description: 'Associations belonging to this role',
        type: () => Association,
        isArray: true,
    })
    @ManyToOne(() => Association, association => association.roles ,{ onDelete: 'CASCADE' })
    @JoinColumn({ name: 'associationId' })
    association: Relation<Association>;



}