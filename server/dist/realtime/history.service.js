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
import { ElementsService } from '../elements/elements.service.js';
const TYPE_NAMES = { rect: 'rectangle', ellipse: 'ellipse', line: 'line', pen: 'stroke', text: 'text' };
export const opTitle = (kind, type) => `${kind === 'add' ? 'Add' : kind === 'update' ? 'Move' : 'Erase'} ${TYPE_NAMES[type] ?? type}`;
const toDto = (el) => {
    const { id, type, ...props } = el;
    return { id, type, props };
};
let HistoryService = class HistoryService {
    prisma;
    elements;
    constructor(prisma, elements) {
        this.prisma = prisma;
        this.elements = elements;
    }
    async load(boardId, clientId) {
        const row = await this.prisma.undoStack.findUnique({ where: { boardId_clientId: { boardId, clientId } } });
        return {
            undo: row?.undo ?? [],
            redo: row?.redo ?? [],
        };
    }
    async save(boardId, clientId, s) {
        const data = {
            undo: s.undo,
            redo: s.redo,
        };
        await this.prisma.undoStack.upsert({
            where: { boardId_clientId: { boardId, clientId } },
            create: { boardId, clientId, ...data },
            update: data,
        });
    }
    async clean(boardId, clientId, s) {
        const ids = [...new Set([...s.undo, ...s.redo].map((o) => o.elementId))];
        const meta = await this.elements.meta(ids);
        console.log({ boardId });
        const ok = (o, stack) => {
            const el = meta.get(o.elementId);
            if (!el || el.updatedBy !== clientId)
                return false;
            const expectDeleted = stack === 'undo' ? o.kind === 'remove' : o.kind === 'add';
            return el.deleted === expectDeleted;
        };
        return { undo: s.undo.filter((o) => ok(o, 'undo')), redo: s.redo.filter((o) => ok(o, 'redo')) };
    }
    async record(boardId, clientId, op) {
        const s = await this.load(boardId, clientId);
        s.undo.push(op);
        s.redo = [];
        await this.save(boardId, clientId, s);
    }
    async state(boardId, clientId) {
        const s = await this.load(boardId, clientId);
        const cleaned = s.undo.length || s.redo.length ? await this.clean(boardId, clientId, s) : s;
        if (cleaned.undo.length !== s.undo.length || cleaned.redo.length !== s.redo.length) {
            await this.save(boardId, clientId, cleaned);
        }
        return {
            canUndo: cleaned.undo.length > 0,
            canRedo: cleaned.redo.length > 0,
            undoTitle: cleaned.undo.at(-1)?.title ?? null,
            redoTitle: cleaned.redo.at(-1)?.title ?? null,
        };
    }
    async undo(boardId, clientId) {
        const s = await this.clean(boardId, clientId, await this.load(boardId, clientId));
        const op = s.undo.pop();
        if (!op) {
            await this.save(boardId, clientId, s);
            return null;
        }
        let action;
        if (op.kind === 'add') {
            await this.elements.remove(op.elementId, clientId);
            action = { type: 'removed', id: op.elementId };
        }
        else {
            await this.elements.upsert(op.pageId, toDto(op.before), clientId);
            action = { type: 'added', element: op.before };
        }
        s.redo.push(op);
        await this.save(boardId, clientId, s);
        return { title: op.title, action };
    }
    async redo(boardId, clientId) {
        const s = await this.clean(boardId, clientId, await this.load(boardId, clientId));
        const op = s.redo.pop();
        if (!op) {
            await this.save(boardId, clientId, s);
            return null;
        }
        let action;
        if (op.kind === 'remove') {
            await this.elements.remove(op.elementId, clientId);
            action = { type: 'removed', id: op.elementId };
        }
        else {
            await this.elements.upsert(op.pageId, toDto(op.after), clientId);
            action = { type: 'added', element: op.after };
        }
        s.undo.push(op);
        await this.save(boardId, clientId, s);
        return { title: op.title, action };
    }
};
HistoryService = __decorate([
    Injectable(),
    __metadata("design:paramtypes", [PrismaService,
        ElementsService])
], HistoryService);
export { HistoryService };
//# sourceMappingURL=history.service.js.map