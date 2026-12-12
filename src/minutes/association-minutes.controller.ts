import {
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Query,
  UseGuards,
  BadRequestException,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { ApiNotFoundResponse, ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { Minute } from './minute.entity.js';
import { parseMinuteDate } from './minute-date.js';
import { MinutesService } from './minutes.service.js';
import { AuthUser, CurrentUser } from '../auth/auth-user.js';

@ApiTags('associations')
@Controller('associations')
export class AssociationMinutesController {
  constructor(private readonly minutesService: MinutesService) {}

  @UseGuards(AuthGuard('jwt'))
  @ApiOkResponse({ type: Minute, isArray: true })
  @ApiNotFoundResponse({ description: 'Association not found.' })
  @Get(':id/minutes')
  async getAssociationMinutes(
    @Param('id', ParseIntPipe) id: number,
    @Query('sort') sort = 'date',
    @Query('order') order = 'ASC',
    @CurrentUser() actor: AuthUser,
  ): Promise<Minute[]> {
    if (sort !== 'date') {
      throw new BadRequestException('Only sorting by date is supported.');
    }
    const normalizedOrder = order.toUpperCase();
    if (normalizedOrder !== 'ASC' && normalizedOrder !== 'DESC') {
      throw new BadRequestException('Order must be ASC or DESC.');
    }

    const minutes = await this.minutesService.getByAssociation(id, actor);
    return minutes.sort((left, right) => {
      const difference =
        parseMinuteDate(left.date) - parseMinuteDate(right.date);
      return normalizedOrder === 'DESC' ? -difference : difference;
    });
  }
}
