import { ApiProperty } from '@nestjs/swagger';
import { IsInt } from 'class-validator';

export class TransferOwnershipInput {
  @ApiProperty({ description: 'The ID of the member who becomes president', example: 2 })
  @IsInt()
  public userId: number;
}
