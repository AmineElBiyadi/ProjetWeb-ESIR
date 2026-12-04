import {
  Controller,
  Get,
  Body,
  Param,
  Put,
  Post,
  Delete,
  UseGuards,
} from '@nestjs/common';
import { AssociationService } from './association.service.js';
import { Association } from './association.entity.js';
import {
  ApiCreatedResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiTags,
} from '@nestjs/swagger';
import { AssociationInput } from './associationInput.js';
import { User } from '../users/user.entity.js';
import { AuthGuard } from '@nestjs/passport';
import { AssociationsDTO } from './association.dto.js';

@UseGuards(AuthGuard('jwt'))
@ApiTags('associations')
@Controller('associations')
export class AssociationController {
  constructor(private service: AssociationService) {}

  @ApiOkResponse({
    description: 'Returns all associations.',
    type: Association,
    isArray: true,
  })
  @Get()
  async getAllAssociations(): Promise<AssociationsDTO[]> {
    const associations = await this.service.getAll();
    return associations.map((association) => this.service.toDTO(association));
  }

  @ApiOkResponse({
    description: 'Returns the association with the specified ID.',
    type: AssociationsDTO,
  })
  @ApiNotFoundResponse({
    description: 'Association not found.',
  })
  @Get(':id')
  async getById(@Param('id') id: string): Promise<AssociationsDTO> {
    const association = await this.service.getById(parseInt(id));
    return this.service.toDTO(association);
  }

  @ApiCreatedResponse({
    description: 'The association has been successfully created.',
    type: AssociationsDTO,
  })
  @Post()
  async createAssociation(
    @Body() input: AssociationInput,
  ): Promise<AssociationsDTO> {
    const idUsers = this.transformStringArrayToNumberArray(
      input.idUsers.map(String),
    );
    const association = await this.service.create(input.name, idUsers);
    const storedAssociation = await this.service.getById(association.id);
    return this.service.toDTO(storedAssociation);
  }

  @ApiOkResponse({
    description: 'Returns the updated association.',
    type: AssociationsDTO,
  })
  @ApiNotFoundResponse({
    description: 'Association not found.',
  })
  @Put(':id')
  public async updateAssociation(
    @Param('id') id: string,
    @Body() input: AssociationInput,
  ): Promise<AssociationsDTO> {
    const idUsers = this.transformStringArrayToNumberArray(
      input.idUsers.map(String),
    );
    const association = await this.service.update(
      parseInt(id),
      input.name,
      idUsers,
    );
    return this.service.toDTO(association);
  }

  @ApiOkResponse({
    description:
      'Returns the TypeORM delete result, including raw and affected.',
  })
  @ApiNotFoundResponse({
    description: 'Association not found.',
  })
  @Delete(':id')
  deleteAssociation(@Param('id') id: string) {
    return this.service.delete(parseInt(id));
  }

  @ApiOkResponse({
    description: 'Returns the users belonging to the association.',
    type: User,
    isArray: true,
  })
  @ApiNotFoundResponse({
    description: 'Association not found.',
  })
  @Get(':id/members')
  getMembers(@Param('id') id: string) {
    return this.service.getMembers(parseInt(id));
  }

  private transformStringArrayToNumberArray(input: string[]): number[] {
    const result: number[] = [];
    for (const element of input) {
      result.push(Number(element));
    }
    return result;
  }
}
