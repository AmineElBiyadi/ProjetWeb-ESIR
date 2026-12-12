import { ApiProperty } from "@nestjs/swagger"
import { IsNotEmpty, IsString, MaxLength } from 'class-validator';

export class RoleUpdate {

    @ApiProperty({
        description: 'The new name of the role of the given user in the given association',
        example: "President",
        type: String,
    })
    @IsString()
    @IsNotEmpty()
    @MaxLength(50)
    public name: string;
}
