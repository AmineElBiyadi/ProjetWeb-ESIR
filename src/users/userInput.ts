import { ApiProperty } from '@nestjs/swagger';
import { IsInt, IsNotEmpty, IsOptional, IsString, Max, MaxLength, Min, MinLength } from 'class-validator';

export class UserInput {
  @ApiProperty({
    description: 'The firstname of the user',
    example: 'Mohamed',
    type: String,
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  public firstname: string;

  @ApiProperty({
    description: 'The lastname of the user',
    example: 'Amine',
    type: String,
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  public lastname: string;

  @ApiProperty({
    description: 'The age of the user',
    minimum: 18,
    default: 18,
    type: Number,
  })
  @IsInt()
  @Min(18)
  @Max(120)
  public age: number;

  @ApiProperty({
    description: 'The password of the user',
    example: 'password123',
    type: String,
  })
  @IsOptional()
  @IsString()
  @MinLength(8)
  public password?: string;
}
