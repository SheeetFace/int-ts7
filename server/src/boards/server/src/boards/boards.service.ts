import { Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../../../../prisma/prisma.service.js';

const INCLUDE = {
  pages: {
    orderBy: { order: 'asc' },
    include: { elements: { where: { deleted: false }, orderBy: { createdAt: 'asc' } } },
  },
} satisfies Prisma.BoardInclude;

type BoardWithPages = Prisma.BoardGetPayload<{ include: { pages: { include: { elements: true } } } }>;

@Injectable()
export class BoardsService {
  constructor(private readonly prisma: PrismaService) {}

  private map(board: BoardWithPages) {
    return {
      id: board.id,
      name: board.name,
      createdAt: board.createdAt.getTime(),
      pages: board.pages.map((p) => ({
        id: p.id,
        name: p.name,
        elements: p.elements.map((e) => ({ id: e.id, type: e.type, ...(e.props as object) })),
      })),
    };
  }

  private async ensureExists(id: string) {
    const exists = await this.prisma.board.findUnique({ where: { id }, select: { id: true } });
    if (!exists) throw new NotFoundException('Board not found');
  }

  async list() {
    const boards = await this.prisma.board.findMany({ orderBy: { createdAt: 'desc' }, include: INCLUDE });
    return boards.map((b) => this.map(b));
  }

  async create(name: string) {
    const board = await this.prisma.board.create({
      data: { name, pages: { create: { name: 'Page 1', order: 0 } } },
      include: INCLUDE,
    });
    return this.map(board);
  }

  async findOne(id: string) {
    const board = await this.prisma.board.findUnique({ where: { id }, include: INCLUDE });
    if (!board) throw new NotFoundException('Board not found');
    return this.map(board);
  }

  async rename(id: string, name: string) {
    await this.ensureExists(id);
    const board = await this.prisma.board.update({ where: { id }, data: { name }, include: INCLUDE });
    return this.map(board);
  }

  async remove(id: string) {
    await this.ensureExists(id);
    await this.prisma.board.delete({ where: { id } });
    return { id };
  }
}