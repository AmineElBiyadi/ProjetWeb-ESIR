import { ApiPropertyOptional } from '@nestjs/swagger';

export class MinuteUpdate {
  @ApiPropertyOptional({
    description: 'The content of the minute',
    example: 'Updated motions from the general assembly',
  })
  content?: string;

  @ApiPropertyOptional({
    description: 'The IDs of the voters',
    example: [1, 2],
    type: [Number],
  })
  idVoters?: number[];

  @ApiPropertyOptional({
    description: 'The assembly date',
    example: '12/12/2021',
  })
  date?: string;

  @ApiPropertyOptional({ description: 'The association ID', example: 1 })
  idAssociation?: number;
}
