import { Body, Controller, Delete, Get, Param, Patch, Post } from '@nestjs/common';
import { BoardsService } from './boards.service.js';
import { CreateBoardDto } from '../../../dto.js';

@Controller('boards')
export class BoardsController {
  constructor(private readonly boards: BoardsService) {}

  @Get()
  list() {
    return this.boards.list();
  }

  @Post()
  create(@Body() dto: CreateBoardDto) {
    return this.boards.create(dto.name);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.boards.findOne(id);
  }

  @Patch(':id')
  rename(@Param('id') id: string, @Body() dto: CreateBoardDto) {
    return this.boards.rename(id, dto.name);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.boards.remove(id);
  }
}