import { Injectable } from '@nestjs/common';
import { ElementsService } from '../elements/elements.service.js';

export type StoredElement = { id: string; type: string } & Record<string, unknown>;
export type Change = { type: 'added'; element: StoredElement } | { type: 'removed'; id: string };

interface Op {
  kind: 'add' | 'update' | 'remove';
  pageId: string;
  elementId: string;
  before: StoredElement | null;
  after: StoredElement | null;
  versionAfter: number;
  title: string;
}

const TYPE_NAMES: Record<string, string> = { rect: 'rectangle', ellipse: 'ellipse', line: 'line', pen: 'stroke', text: 'text' };
export const opTitle = (kind: Op['kind'], type: string) =>
  `${kind === 'add' ? 'Add' : kind === 'update' ? 'Move' : 'Erase'} ${TYPE_NAMES[type] ?? type}`;

const toDto = (el: StoredElement) => {
  const { id, type, ...props } = el;
  return { id, type, props };
};

@Injectable()
export class HistoryService {
  private readonly stacks = new Map<string, { undo: Op[]; redo: Op[] }>();

  private get(socketId: string) {
    let s = this.stacks.get(socketId);
    if (!s) {
      s = { undo: [], redo: [] };
      this.stacks.set(socketId, s);
    }
    return s;
  }

  record(socketId: string, op: Op) {
    const s = this.get(socketId);
    s.undo.push(op);
    s.redo = [];
  }

  state(socketId: string) {
    const s = this.get(socketId);
    return {
      canUndo: s.undo.length > 0,
      canRedo: s.redo.length > 0,
      undoTitle: s.undo.at(-1)?.title ?? null,
      redoTitle: s.redo.at(-1)?.title ?? null,
    };
  }

  clear(socketId: string) {
    this.stacks.delete(socketId);
  }

  async undo(socketId: string, elements: ElementsService): Promise<{ title: string; action: Change } | null> {
    const s = this.get(socketId);
    while (s.undo.length) {
      const op = s.undo.pop()!;
      const current = await elements.state(op.elementId);
      if (!current || current.version !== op.versionAfter) continue;
      if (op.kind === 'add') {
        const { version } = await elements.remove(op.elementId);
        s.redo.push({ ...op, versionAfter: version });
        return { title: op.title, action: { type: 'removed', id: op.elementId } };
      }
      const { element, version } = await elements.upsert(op.pageId, toDto(op.before!));
      s.redo.push({ ...op, versionAfter: version });
      return { title: op.title, action: { type: 'added', element } };
    }
    return null;
  }

  async redo(socketId: string, elements: ElementsService): Promise<{ title: string; action: Change } | null> {
    const s = this.get(socketId);
    while (s.redo.length) {
      const op = s.redo.pop()!;
      const current = await elements.state(op.elementId);
      if (!current || current.version !== op.versionAfter) continue;
      if (op.kind === 'remove') {
        const { version } = await elements.remove(op.elementId);
        s.undo.push({ ...op, versionAfter: version });
        return { title: op.title, action: { type: 'removed', id: op.elementId } };
      }
      const { element, version } = await elements.upsert(op.pageId, toDto(op.after!));
      s.undo.push({ ...op, versionAfter: version });
      return { title: op.title, action: { type: 'added', element } };
    }
    return null;
  }
}