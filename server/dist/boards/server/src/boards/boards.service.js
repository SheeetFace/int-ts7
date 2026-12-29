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
import { PrismaService } from '../../../../prisma/prisma.service.js';
const INCLUDE = {
    pages: {
        orderBy: { order: 'asc' },
        include: { elements: { where: { deleted: false }, orderBy: { createdAt: 'asc' } } },
    },
};
let BoardsService = class BoardsService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    map(board) {
        return {
            id: board.id,
            name: board.name,
            createdAt: board.createdAt.getTime(),
            pages: board.pages.map((p) => ({
                id: p.id,
                name: p.name,
                elements: p.elements.map((e) => ({ id: e.id, type: e.type, ...e.props })),
            })),
        };
    }
    async ensureExists(id) {
        const exists = await this.prisma.board.findUnique({ where: { id }, select: { id: true } });
        if (!exists)
            throw new NotFoundException('Board not found');
    }
    async list() {
        const boards = await this.prisma.board.findMany({ orderBy: { createdAt: 'desc' }, include: INCLUDE });
        return boards.map((b) => this.map(b));
    }
    async create(name) {
        const board = await this.prisma.board.create({
            data: { name, pages: { create: { name: 'Page 1', order: 0 } } },
            include: INCLUDE,
        });
        return this.map(board);
    }
    async findOne(id) {
        const board = await this.prisma.board.findUnique({ where: { id }, include: INCLUDE });
        if (!board)
            throw new NotFoundException('Board not found');
        return this.map(board);
    }
    async rename(id, name) {
        await this.ensureExists(id);
        const board = await this.prisma.board.update({ where: { id }, data: { name }, include: INCLUDE });
        return this.map(board);
    }
    async remove(id) {
        await this.ensureExists(id);
        await this.prisma.board.delete({ where: { id } });
        return { id };
    }
};
BoardsService = __decorate([
    Injectable(),
    __metadata("design:paramtypes", [PrismaService])
], BoardsService);
export { BoardsService };
//# sourceMappingURL=boards.service.js.map