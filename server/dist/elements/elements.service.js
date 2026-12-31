var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
const map = (el) => ({
    id: el.id,
    type: el.type,
    ...el.props,
});
let ElementsService = class ElementsService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async upsert(pageId, dto, by) {
        const page = await this.prisma.page.findUnique({ where: { id: pageId }, select: { id: true } });
        if (!page)
            throw new NotFoundException('Page not found');
        const el = await this.prisma.element.upsert({
            where: { id: dto.id },
            create: { id: dto.id, pageId, type: dto.type, props: dto.props, updatedBy: by },
            update: { deleted: false, props: dto.props, updatedBy: by, version: { increment: 1 } },
        });
        return { element: map(el), version: el.version };
    }
    async remove(id, by) {
        const el = await this.prisma.element.findUnique({ where: { id } });
        if (!el)
            throw new NotFoundException('Element not found');
        const updated = await this.prisma.element.update({
            where: { id },
            data: { deleted: true, updatedBy: by, version: { increment: 1 } },
        });
        return { element: map(updated), version: updated.version };
    }
    async state(id) {
        const el = await this.prisma.element.findUnique({ where: { id } });
        if (!el)
            return null;
        return { pageId: el.pageId, deleted: el.deleted, element: map(el) };
    }
    async meta(ids) {
        const rows = await this.prisma.element.findMany({
            where: { id: { in: ids } },
            select: { id: true, deleted: true, updatedBy: true },
        });
        return new Map(rows.map((r) => [r.id, r]));
    }
};
ElementsService = __decorate([
    Injectable(),
    __metadata("design:paramtypes", [PrismaService])
], ElementsService);
export { ElementsService };
//# sourceMappingURL=elements.service.js.map