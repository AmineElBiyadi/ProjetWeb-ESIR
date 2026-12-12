import {Controller,Get,Body,Param,Put,Post,Delete,UseGuards,ForbiddenException,Request,} from '@nestjs/common';
import { User } from './user.entity.js';
import { UsersService } from './users.service.js';
import {ApiCreatedResponse,ApiForbiddenResponse,ApiNotFoundResponse,ApiOkResponse,ApiTags} from '@nestjs/swagger';
import { UserInput } from './userInput.js';
import { AuthGuard } from '@nestjs/passport';
import { Role } from '../role/role.entity.js';
import { ChangePasswordInput } from './changePasswordInput.js';

@ApiTags('users')
@Controller('users')
export class UsersController {
  constructor(private service: UsersService) {}

  @UseGuards(AuthGuard('jwt'))
  @ApiOkResponse({
    description: 'Returns all users.',
    type: User,
    isArray: true,
  })
  @Get()
  getAllUsers() {
    return this.service.getAll();
  }

  @UseGuards(AuthGuard('jwt'))
  @ApiOkResponse({
    description: 'Returns the roles belonging to the specified user.',
    type: Role,
    isArray: true,
  })
  @ApiNotFoundResponse({ description: 'User not found.' })
  @Get(':id/roles')
  getRoles(@Param('id') id: string): Promise<Role[]> {
    return this.service.getRoles(parseInt(id));
  }

  @UseGuards(AuthGuard('jwt'))
  @ApiOkResponse({
    description: 'Returns the user with the specified ID.',
    type: User,
  })
  @ApiNotFoundResponse({
    description: 'User not found.',
  })
  @Get(':id')
  getById(@Param('id') id: string) {
    return this.service.getById(parseInt(id));
  }

  @ApiCreatedResponse({
    description: 'The user has been successfully created.',
    type: User,
  })
  @Post()
  async createUser(@Body() input: UserInput): Promise<User> {
    return this.service.create(
      input.lastname,
      input.firstname,
      input.age,
      input.password,
    );
  }

  @UseGuards(AuthGuard('jwt'))
  @ApiOkResponse({
    description: 'Returns the updated user.',
    type: User,
  })
  @ApiNotFoundResponse({
    description: 'User not found.',
  })
  @Put(':id')
  async updateUser(
    @Param('id') id: string,
    @Body() input: UserInput,
  ): Promise<User> {
    return this.service.update(
      parseInt(id),
      input.lastname,
      input.firstname,
      input.age,
    );
  }

  @ApiOkResponse({
    description: 'The user has been successfully deleted.',
  })
  @ApiNotFoundResponse({
    description: 'User not found.',
  })
  @UseGuards(AuthGuard('jwt'))
  @Delete(':id')
  deleteUser(@Param('id') id: string) {
    return this.service.delete(parseInt(id));
  }

  @ApiOkResponse({
    description: 'Returns the updated user with the new password.',
    type: User,
  })
  @ApiNotFoundResponse({ description: 'User not found.' })
  @ApiForbiddenResponse({ description: 'You can only change your own password.' })
  @UseGuards(AuthGuard('jwt'))
  @Put(':id/password')
  updateUserPassword(@Param('id') id: string,@Body() input: ChangePasswordInput,@Request() request: { user: { id: number } }): Promise<User> {
    if (request.user.id !== parseInt(id)) {
      throw new ForbiddenException('You can only change your own password.');
    }
    return this.service.updatePassword(parseInt(id), input.currentPassword, input.password);
  }
}
