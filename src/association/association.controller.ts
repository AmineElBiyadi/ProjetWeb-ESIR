import {
  Controller,
  Get,
  Body,
  Param,
  Put,
  Post,
  Delete,
  UseGuards,
  ParseIntPipe,
} from '@nestjs/common';
import {
  ApiConflictResponse,
  ApiCreatedResponse,
  ApiForbiddenResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiTags,
} from '@nestjs/swagger';
import { AuthGuard } from '@nestjs/passport';
import { AssociationService } from './association.service.js';
import { AssociationInput } from './associationInput.js';
import { AssociationsDTO } from './association.dto.js';
import { TransferOwnershipInput } from './transfer-ownership.input.js';
import { User } from '../users/user.entity.js';
import { AuthUser, CurrentUser, assertRegularUser } from '../auth/auth-user.js';

@UseGuards(AuthGuard('jwt'))
@ApiTags('associations')
@Controller('associations')
export class AssociationController {
  constructor(private service: AssociationService) {}

  @ApiOkResponse({
    description: 'Returns all associations with their president and members.',
    type: AssociationsDTO,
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
  @ApiNotFoundResponse({ description: 'Association not found.' })
  @Get(':id')
  async getById(@Param('id', ParseIntPipe) id: number): Promise<AssociationsDTO> {
    return this.service.toDTO(await this.service.getById(id));
  }

  @ApiCreatedResponse({
    description: 'The association has been created; the logged-in user is its president.',
    type: AssociationsDTO,
  })
  @ApiForbiddenResponse({ description: 'Administrators cannot own an association.' })
  @Post()
  async createAssociation(
    @Body() input: AssociationInput,
    @CurrentUser() actor: AuthUser,
  ): Promise<AssociationsDTO> {
    assertRegularUser(actor);
    const association = await this.service.create(input.name, input.idUsers, actor.id);
    return this.service.toDTO(await this.service.getById(association.id));
  }

  @ApiOkResponse({ description: 'Returns the updated association.', type: AssociationsDTO })
  @ApiNotFoundResponse({ description: 'Association not found.' })
  @ApiForbiddenResponse({ description: 'Only the president or an administrator can edit it.' })
  @Put(':id')
  public async updateAssociation(
    @Param('id', ParseIntPipe) id: number,
    @Body() input: AssociationInput,
    @CurrentUser() actor: AuthUser,
  ): Promise<AssociationsDTO> {
    return this.service.toDTO(await this.service.update(id, input.name, input.idUsers, actor));
  }

  @ApiOkResponse({ description: 'The association was deleted.' })
  @ApiNotFoundResponse({ description: 'Association not found.' })
  @ApiForbiddenResponse({ description: 'Only the president or an administrator can delete it.' })
  @Delete(':id')
  deleteAssociation(@Param('id', ParseIntPipe) id: number, @CurrentUser() actor: AuthUser) {
    return this.service.delete(id, actor);
  }

  @ApiCreatedResponse({ description: 'The logged-in user joined the association.', type: AssociationsDTO })
  @ApiConflictResponse({ description: 'Already a member.' })
  @Post(':id/join')
  async join(@Param('id', ParseIntPipe) id: number, @CurrentUser() actor: AuthUser): Promise<AssociationsDTO> {
    return this.service.toDTO(await this.service.join(id, actor));
  }

  @ApiCreatedResponse({ description: 'The logged-in user left the association.', type: AssociationsDTO })
  @ApiConflictResponse({ description: 'The president must transfer the presidency first.' })
  @Post(':id/leave')
  async leave(@Param('id', ParseIntPipe) id: number, @CurrentUser() actor: AuthUser): Promise<AssociationsDTO> {
    return this.service.toDTO(await this.service.leave(id, actor));
  }

  @ApiOkResponse({ description: 'The presidency was given to another member.', type: AssociationsDTO })
  @ApiForbiddenResponse({ description: 'Only the president or an administrator can do this.' })
  @Put(':id/owner')
  async transferOwnership(
    @Param('id', ParseIntPipe) id: number,
    @Body() input: TransferOwnershipInput,
    @CurrentUser() actor: AuthUser,
  ): Promise<AssociationsDTO> {
    return this.service.toDTO(await this.service.transferOwnership(id, input.userId, actor));
  }

  @ApiOkResponse({
    description: 'Returns the users belonging to the association.',
    type: User,
    isArray: true,
  })
  @ApiNotFoundResponse({ description: 'Association not found.' })
  @Get(':id/members')
  getMembers(@Param('id', ParseIntPipe) id: number) {
    return this.service.getMembers(id);
  }
}
