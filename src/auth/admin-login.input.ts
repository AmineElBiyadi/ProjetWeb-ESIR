import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, MaxLength } from 'class-validator';

export class AdminLoginInput {
  @ApiProperty({ description: 'The administrator login', example: 'admin' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  public username: string;

  @ApiProperty({ description: 'The administrator password', example: 'password123' })
  @IsString()
  @IsNotEmpty()
  public password: string;
}
