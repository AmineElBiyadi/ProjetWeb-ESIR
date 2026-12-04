import { ApiProperty } from '@nestjs/swagger';

export class MinuteInput {
  @ApiProperty({
    description: 'The content of the minute',
    example: 'Accepted motions from the general assembly',
  })
  content: string;

  @ApiProperty({
    description: 'The IDs of the voters',
    example: [1, 2],
    type: [Number],
  })
  idVoters: number[];

  @ApiProperty({ description: 'The assembly date', example: '12/12/2021' })
  date: string;

  @ApiProperty({ description: 'The association ID', example: 1 })
  idAssociation: number;
}
