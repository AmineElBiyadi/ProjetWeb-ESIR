import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, MinLength } from 'class-validator';

export class ChangePasswordInput {
  @ApiProperty({ description: 'The current password', example: 'oldpassword' })
  @IsString()
  @IsNotEmpty()
  public currentPassword: string;

  @ApiProperty({ description: 'The new password (8 characters minimum)', example: 'newpassword123' })
  @IsString()
  @MinLength(8)
  public password: string;
}