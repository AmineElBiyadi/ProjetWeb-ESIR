import {
  Controller,
  Get,
  Body,
  Param,
  Put,
  Post,
  Delete,
  UseGuards,
  ForbiddenException,
  BadRequestException,
  ParseIntPipe,
  Query,
} from '@nestjs/common';
import {
  ApiConflictResponse,
  ApiCreatedResponse,
  ApiForbiddenResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiQuery,
  ApiTags,
} from '@nestjs/swagger';
import { AuthGuard } from '@nestjs/passport';
import { User } from './user.entity.js';
import { UsersService } from './users.service.js';
import { UserInput } from './userInput.js';
import { Role } from '../role/role.entity.js';
import { ChangePasswordInput } from './changePasswordInput.js';
import { UserSummary } from './user-summary.dto.js';
import { AuthUser, CurrentUser, assertAdmin, assertSelfOrAdmin, isSelf } from '../auth/auth-user.js';

@ApiTags('users')
@Controller('users')
export class UsersController {
  constructor(private service: UsersService) {}

  @UseGuards(AuthGuard('jwt'))
  @ApiOkResponse({ description: 'Returns all users (administrators only).', type: User, isArray: true })
  @ApiForbiddenResponse({ description: 'Only an administrator can list all users.' })
  @Get()
  getAllUsers(@CurrentUser() actor: AuthUser) {
    assertAdmin(actor);
    return this.service.getAll();
  }

  @UseGuards(AuthGuard('jwt'))
  @ApiOkResponse({
    description: 'Finds users by ID, first name or last name (20 results maximum), to add them to an association.',
    type: UserSummary,
    isArray: true,
  })
  @ApiQuery({ name: 'q', example: 'Doe' })
  @Get('search')
  search(@Query('q') query = ''): Promise<UserSummary[]> {
    return this.service.search(query);
  }

  @UseGuards(AuthGuard('jwt'))
  @ApiOkResponse({ description: 'Returns the roles belonging to the specified user.', type: Role, isArray: true })
  @ApiNotFoundResponse({ description: 'User not found.' })
  @ApiForbiddenResponse({ description: 'You can only see your own roles.' })
  @Get(':id/roles')
  getRoles(@Param('id', ParseIntPipe) id: number, @CurrentUser() actor: AuthUser): Promise<Role[]> {
    assertSelfOrAdmin(actor, id);
    return this.service.getRoles(id);
  }

  @UseGuards(AuthGuard('jwt'))
  @ApiOkResponse({ description: 'Returns the user with the specified ID.', type: User })
  @ApiNotFoundResponse({ description: 'User not found.' })
  @ApiForbiddenResponse({ description: 'You can only see your own account.' })
  @Get(':id')
  getById(@Param('id', ParseIntPipe) id: number, @CurrentUser() actor: AuthUser) {
    assertSelfOrAdmin(actor, id);
    return this.service.getById(id);
  }

  @ApiCreatedResponse({ description: 'The user has been successfully created.', type: User })
  @Post()
  async createUser(@Body() input: UserInput): Promise<User> {
    return this.service.create(input.lastname, input.firstname, input.age, input.password);
  }

  @UseGuards(AuthGuard('jwt'))
  @ApiOkResponse({ description: 'Returns the updated user.', type: User })
  @ApiNotFoundResponse({ description: 'User not found.' })
  @ApiForbiddenResponse({ description: 'You can only edit your own account.' })
  @Put(':id')
  async updateUser(
    @Param('id', ParseIntPipe) id: number,
    @Body() input: UserInput,
    @CurrentUser() actor: AuthUser,
  ): Promise<User> {
    assertSelfOrAdmin(actor, id);
    return this.service.update(id, input.lastname, input.firstname, input.age);
  }

  @UseGuards(AuthGuard('jwt'))
  @ApiOkResponse({ description: 'The user has been successfully deleted.' })
  @ApiNotFoundResponse({ description: 'User not found.' })
  @ApiForbiddenResponse({ description: 'You can only delete your own account.' })
  @ApiConflictResponse({ description: 'The user still presides an association.' })
  @Delete(':id')
  deleteUser(@Param('id', ParseIntPipe) id: number, @CurrentUser() actor: AuthUser) {
    assertSelfOrAdmin(actor, id);
    return this.service.delete(id);
  }

  @UseGuards(AuthGuard('jwt'))
  @ApiOkResponse({ description: 'Returns the updated user with the new password.', type: User })
  @ApiNotFoundResponse({ description: 'User not found.' })
  @ApiForbiddenResponse({
    description: 'A user can only change their own password (with the current one); an administrator can reset any password.',
  })
  @Put(':id/password')
  updateUserPassword(
    @Param('id', ParseIntPipe) id: number,
    @Body() input: ChangePasswordInput,
    @CurrentUser() actor: AuthUser,
  ): Promise<User> {
    if (actor.isAdmin) {
      return this.service.resetPassword(id, input.password);
    }
    if (!isSelf(actor, id)) {
      throw new ForbiddenException('You can only change your own password.');
    }
    if (!input.currentPassword) {
      throw new BadRequestException('The current password is required.');
    }
    return this.service.updatePassword(id, input.currentPassword, input.password);
  }
}
