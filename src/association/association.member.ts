import { ApiProperty } from '@nestjs/swagger';

export class Member {
  @ApiProperty({ description: 'The member (user) ID', example: 1 })
  id: number;

  @ApiProperty({ description: 'The member last name', example: 'Doe' })
  name: string;

  @ApiProperty({ description: 'The member first name', example: 'John' })
  firstname: string;

  @ApiProperty({ description: 'The member age', example: 23 })
  age: number;

  @ApiProperty({ description: 'The member role', example: 'president' })
  role: string;
}
