import { ApiProperty } from '@nestjs/swagger';
import { Member } from './association.member.js';

export class AssociationOwner {
  @ApiProperty({ description: 'The president (user) ID', example: 1 })
  id: number;

  @ApiProperty({ description: 'The president last name', example: 'Doe' })
  name: string;

  @ApiProperty({ description: 'The president first name', example: 'John' })
  firstname: string;
}

export class AssociationsDTO {
  @ApiProperty({ description: 'The association ID', example: 1 })
  id: number;

  @ApiProperty({ description: 'The association name', example: 'Club' })
  name: string;

  @ApiProperty({ description: 'The president (owner) of the association', type: () => AssociationOwner, nullable: true })
  owner: AssociationOwner | null;

  @ApiProperty({ type: () => Member, isArray: true })
  members: Member[];
}
