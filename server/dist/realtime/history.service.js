var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
import { Injectable } from '@nestjs/common';
const TYPE_NAMES = { rect: 'rectangle', ellipse: 'ellipse', line: 'line', pen: 'stroke', text: 'text' };
export const opTitle = (kind, type) => `${kind === 'add' ? 'Add' : kind === 'update' ? 'Move' : 'Erase'} ${TYPE_NAMES[type] ?? type}`;
const toDto = (el) => {
    const { id, type, ...props } = el;
    return { id, type, props };
};
let HistoryService = class HistoryService {
    stacks = new Map();
    get(socketId) {
        let s = this.stacks.get(socketId);
        if (!s) {
            s = { undo: [], redo: [] };
            this.stacks.set(socketId, s);
        }
        return s;
    }
    record(socketId, op) {
        const s = this.get(socketId);
        s.undo.push(op);
        s.redo = [];
    }
    state(socketId) {
        const s = this.get(socketId);
        return {
            canUndo: s.undo.length > 0,
            canRedo: s.redo.length > 0,
            undoTitle: s.undo.at(-1)?.title ?? null,
            redoTitle: s.redo.at(-1)?.title ?? null,
        };
    }
    clear(socketId) {
        this.stacks.delete(socketId);
    }
    async undo(socketId, elements) {
        const s = this.get(socketId);
        while (s.undo.length) {
            const op = s.undo.pop();
            const current = await elements.state(op.elementId);
            if (!current || current.version !== op.versionAfter)
                continue;
            if (op.kind === 'add') {
                const { version } = await elements.remove(op.elementId);
                s.redo.push({ ...op, versionAfter: version });
                return { title: op.title, action: { type: 'removed', id: op.elementId } };
            }
            const { element, version } = await elements.upsert(op.pageId, toDto(op.before));
            s.redo.push({ ...op, versionAfter: version });
            return { title: op.title, action: { type: 'added', element } };
        }
        return null;
    }
    async redo(socketId, elements) {
        const s = this.get(socketId);
        while (s.redo.length) {
            const op = s.redo.pop();
            const current = await elements.state(op.elementId);
            if (!current || current.version !== op.versionAfter)
                continue;
            if (op.kind === 'remove') {
                const { version } = await elements.remove(op.elementId);
                s.undo.push({ ...op, versionAfter: version });
                return { title: op.title, action: { type: 'removed', id: op.elementId } };
            }
            const { element, version } = await elements.upsert(op.pageId, toDto(op.after));
            s.undo.push({ ...op, versionAfter: version });
            return { title: op.title, action: { type: 'added', element } };
        }
        return null;
    }
};
HistoryService = __decorate([
    Injectable()
], HistoryService);
export { HistoryService };
//# sourceMappingURL=history.service.js.map