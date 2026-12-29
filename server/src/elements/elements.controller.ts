import { Body, Controller, Delete, Param, Post } from '@nestjs/common';
import { ElementsService } from './elements.service.js';
import { UpsertElementDto } from './dto.js';

@Controller()
export class ElementsController {
  constructor(private readonly elements: ElementsService) {}

  @Post('pages/:pageId/elements')
  upsert(@Param('pageId') pageId: string, @Body() dto: UpsertElementDto) {
    return this.elements.upsert(pageId, dto);
  }

  @Delete('elements/:id')
  remove(@Param('id') id: string) {
    return this.elements.remove(id);
  }
}