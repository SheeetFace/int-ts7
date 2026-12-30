import { Controller, Get, Param } from '@nestjs/common';
import { ActionsService } from './actions.service.js';

@Controller('boards')
export class ActionsController {
  constructor(private readonly actions: ActionsService) {}

  @Get(':id/actions')
  list(@Param('id') id: string) {
    return this.actions.list(id);
  }
}