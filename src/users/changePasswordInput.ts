import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsOptional, IsString, MinLength } from 'class-validator';

export class ChangePasswordInput {
  @ApiProperty({
    description: 'The current password (required for a user, ignored for an administrator)',
    example: 'oldpassword',
    required: false,
  })
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  public currentPassword?: string;

  @ApiProperty({ description: 'The new password (8 characters minimum)', example: 'newpassword123' })
  @IsString()
  @MinLength(8)
  public password: string;
}