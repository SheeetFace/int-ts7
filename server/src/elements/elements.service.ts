import { Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service.js';
import { UpsertElementDto } from './dto.js';

const map = (el: { id: string; type: string; props: unknown }) => ({
  id: el.id,
  type: el.type,
  ...(el.props as object),
});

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
    return { element: map(el), version: el.version };
  }

  async remove(id: string) {
    const el = await this.prisma.element.findUnique({ where: { id } });
    if (!el) throw new NotFoundException('Element not found');
    const updated = await this.prisma.element.update({
      where: { id },
      data: { deleted: true, version: { increment: 1 } },
    });
    return { element: map(updated), version: updated.version };
  }

  async state(id: string) {
    const el = await this.prisma.element.findUnique({ where: { id } });
    if (!el) return null;
    return { pageId: el.pageId, version: el.version, deleted: el.deleted, element: map(el) };
  }
}