import { Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service.js';
import { UpsertElementDto } from './dto.js';

@Injectable()
export class ElementsService {
  constructor(private readonly prisma: PrismaService) {}

  async upsert(pageId: string, dto: UpsertElementDto) {
    const page = await this.prisma.page.findUnique({ where: { id: pageId }, select: { id: true } });
    if (!page) throw new NotFoundException('Page not found');
    const el = await this.prisma.element.upsert({
      where: { id: dto.id },
      create: { id: dto.id, pageId, type: dto.type, props: dto.props as Prisma.InputJsonValue },
      update: { deleted: false, props: dto.props as Prisma.InputJsonValue, version: { increment: 1 } },
    });
    return { id: el.id, type: el.type, ...(el.props as object) };
  }

  async remove(id: string) {
    const el = await this.prisma.element.findUnique({ where: { id }, select: { id: true } });
    if (!el) throw new NotFoundException('Element not found');
    await this.prisma.element.update({ where: { id }, data: { deleted: true, version: { increment: 1 } } });
    return { id };
  }
}