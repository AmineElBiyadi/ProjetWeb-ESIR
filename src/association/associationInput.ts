import { ApiProperty } from "@nestjs/swagger";
import { IsArray, IsInt, IsNotEmpty, IsOptional, IsString, MaxLength } from 'class-validator';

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
        description: 'The users ids in the association (the president is always kept as a member)',
        example: [1, 2, 3],
        type: [Number],
        required: false,
    })
    @IsOptional()
    @IsArray()
    @IsInt({ each: true })
    public idUsers: number[] = [];
}
