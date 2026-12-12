import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsArray, IsInt, IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class MinuteUpdate {
  @ApiPropertyOptional({
    description: 'The content of the minute',
    example: 'Updated motions from the general assembly',
  })
  @IsOptional() 
  @IsString() 
  @IsNotEmpty()
  content?: string;

  @ApiPropertyOptional({
    description: 'The IDs of the voters',
    example: [1, 2],
    type: [Number],
  })
  @IsOptional()
  @IsArray()
  @IsInt({ each: true })
  idVoters?: number[];

  @ApiPropertyOptional({
    description: 'The assembly date',
    example: '12/12/2021',
  })
  @IsOptional()
  @IsString() 
  @IsNotEmpty()
  date?: string;

  @ApiPropertyOptional({ description: 'The association ID', example: 1 })
  @IsOptional()
  @IsInt()
  idAssociation?: number;
}
