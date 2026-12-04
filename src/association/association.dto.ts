import { ApiProperty } from '@nestjs/swagger';
import { Member } from './association.member.js';

export class AssociationsDTO {
  @ApiProperty({ description: 'The association name', example: 'Club' })
  name: string;

  @ApiProperty({ type: () => Member, isArray: true })
  members: Member[];
}
