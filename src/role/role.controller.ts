import { Body, Controller, Get, Param, Post, Delete, Put, UseGuards } from '@nestjs/common';
import { RoleService } from './role.service.js';
import { ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { Role } from './role.entity.js';
import { RoleInput } from './role.input.js';
import { User } from '../users/user.entity.js';
import { AuthGuard } from '@nestjs/passport';
import { RoleUpdate } from './role.update.js';
import { AuthUser, CurrentUser } from '../auth/auth-user.js';

@UseGuards(AuthGuard('jwt'))
@ApiTags('roles')
@Controller('roles')
export class RoleController {

  constructor(private roleService: RoleService) {}

  @ApiOkResponse({
    description: 'Returns users with the specified role name.',
    type: User,
    isArray: true,
  })
  @Get('users/:name')
  getUsersByRole(@Param('name') name: string): Promise<User[]> {
    return this.roleService.getUsersByRole(name);
  }

  @ApiOkResponse({
    description: "Returns user's role on a specific association.",
    type: Role,
    isArray: true,
  })
  @Get(':userId/:associationId')
  getUserAssociationRole(
    @Param('userId') userId: string,
    @Param('associationId') associationId: string,
  ) {
    return this.roleService.getRole(parseInt(userId), parseInt(associationId));
  }

  @ApiOkResponse({
    description: 'Creates a new role for a user in a specific association.',
    type: Role,
    isArray: true,
  })
  @Post()
  createUserAssociationRole(@Body() input: RoleInput, @CurrentUser() actor: AuthUser) {
    return this.roleService.createRole(
      input.idUser,
      input.idAssociation,
      input.name,
      actor,
    );
  }

  @ApiOkResponse({
    description: 'Updates the role of a user in a specific association.',
    type: Role,
    isArray: true,
  })
  @Put(':userId/:associationId')
  updateUserAssociationRole(
    @Param('userId') userId: string,
    @Param('associationId') associationId: string,
    @Body() input: RoleUpdate,
    @CurrentUser() actor: AuthUser,
  ) {
    return this.roleService.updateRole(
      parseInt(userId),
      parseInt(associationId),
      input.name,
      actor,
    );
  }

  @ApiOkResponse({
    description: 'Deletes the role of a user in a specific association.',
    type: Role,
    isArray: true,
  })
  @Delete(':userId/:associationId')
  deleteUserAssociationRole(
    @Param('userId') userId: string,
    @Param('associationId') associationId: string,
    @CurrentUser() actor: AuthUser,
  ) {
    return this.roleService.deleteRole(
      parseInt(userId),
      parseInt(associationId),
      actor,
    );
  }
}
