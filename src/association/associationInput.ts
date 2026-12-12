import { ApiProperty } from "@nestjs/swagger";
import { IsArray, IsInt, IsNotEmpty, IsString, MaxLength } from 'class-validator';

export class AssociationInput {

    @ApiProperty({
        description: 'The name of the association',
        example: "Association RAHMA ",
        type: String,   
    })
    @IsString()
    @IsNotEmpty()
    @MaxLength(100)
    public name: string;

    @ApiProperty({
        description: 'The users ids in the association',
        example: "[1, 2, 3]",
        type: [Number],
    })
    @IsArray()
    @IsInt({ each: true })
    public idUsers: number[];  
}