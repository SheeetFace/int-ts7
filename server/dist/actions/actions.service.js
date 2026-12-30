var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
const map = (a) => ({
    id: a.id,
    nickname: a.nickname,
    type: a.type,
    title: a.title,
    createdAt: a.createdAt.getTime(),
});
let ActionsService = class ActionsService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async record(input) {
        const action = await this.prisma.action.create({ data: input });
        return map(action);
    }
    async list(boardId) {
        const actions = await this.prisma.action.findMany({
            where: { boardId },
            orderBy: { createdAt: 'desc' },
            take: 100,
        });
        return actions.map(map);
    }
};
ActionsService = __decorate([
    Injectable(),
    __metadata("design:paramtypes", [PrismaService])
], ActionsService);
export { ActionsService };
//# sourceMappingURL=actions.service.js.map