import { ApiProperty } from '@nestjs/swagger';
import { IsArray, IsInt, IsNotEmpty, IsString } from 'class-validator';

export class MinuteInput {
  @ApiProperty({
    description: 'The content of the minute',
    example: 'Accepted motions from the general assembly',
  })
  @IsString()
  @IsNotEmpty()
  content: string;

  @ApiProperty({
    description: 'The IDs of the voters',
    example: [1, 2],
    type: [Number],
  })
  @IsArray()
  @IsInt({ each: true })
  idVoters: number[];

  @ApiProperty({ description: 'The assembly date', example: '12/12/2021' })
  @IsString()
  @IsNotEmpty()
  date: string;

  @ApiProperty({ description: 'The association ID', example: 1 })
  @IsInt()
  idAssociation: number;
}
