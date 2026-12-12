import {Body,Controller,Delete,Get,Param,ParseIntPipe,Post,Put, UseGuards} from '@nestjs/common';
import {ApiCreatedResponse,ApiNotFoundResponse,ApiOkResponse,ApiTags} from '@nestjs/swagger';
import { Minute } from './minute.entity.js';
import { MinuteInput } from './minute.input.js';
import { MinuteUpdate } from './minute.update.js';
import { MinutesService } from './minutes.service.js';
import { AuthGuard } from '@nestjs/passport';
import { AuthUser, CurrentUser } from '../auth/auth-user.js';

@UseGuards(AuthGuard('jwt'))
@ApiTags('minutes')
@Controller('minutes')
export class MinutesController {
  constructor(private readonly minutesService: MinutesService) {}

  @ApiCreatedResponse({ type: Minute })
  @Post()
  create(@Body() input: MinuteInput, @CurrentUser() actor: AuthUser): Promise<Minute> {
    const voterIds = Array.isArray(input.idVoters)
      ? input.idVoters.map(Number)
      : input.idVoters === undefined
        ? []
        : [Number(input.idVoters)];
    return this.minutesService.create(
      input.content,
      voterIds,
      input.date,
      Number(input.idAssociation),
      actor,
    );
  }

  @ApiOkResponse({ type: Minute })
  @ApiNotFoundResponse({ description: 'Minute not found.' })
  @Get(':id')
  getById(@Param('id', ParseIntPipe) id: number, @CurrentUser() actor: AuthUser): Promise<Minute> {
    return this.minutesService.getById(id, actor);
  }

  @ApiOkResponse({ type: Minute })
  @ApiNotFoundResponse({ description: 'Minute not found.' })
  @Put(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() input: MinuteUpdate,
    @CurrentUser() actor: AuthUser,
  ): Promise<Minute> {
    if (input.idVoters !== undefined) {
      input.idVoters = Array.isArray(input.idVoters)
        ? input.idVoters.map(Number)
        : [Number(input.idVoters)];
    }
    if (input.idAssociation !== undefined) {
      input.idAssociation = Number(input.idAssociation);
    }
    return this.minutesService.update(id, input, actor);
  }

  @ApiOkResponse({ description: 'The minute was deleted.' })
  @ApiNotFoundResponse({ description: 'Minute not found.' })
  @Delete(':id')
  delete(@Param('id', ParseIntPipe) id: number, @CurrentUser() actor: AuthUser): Promise<void> {
    return this.minutesService.delete(id, actor);
  }
}
