import { ApiProperty } from '@nestjs/swagger';

export class UserSummary {
  @ApiProperty({ description: 'The user ID', example: 1 })
  id: number;

  @ApiProperty({ description: "The user's last name", example: 'Doe' })
  lastname: string;

  @ApiProperty({ description: "The user's first name", example: 'John' })
  firstname: string;
}
