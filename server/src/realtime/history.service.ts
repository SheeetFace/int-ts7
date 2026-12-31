import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service.js';
import { ElementsService } from '../elements/elements.service.js';

export type StoredElement = { id: string; type: string } & Record<string, unknown>;
export type Change = { type: 'added'; element: StoredElement } | { type: 'removed'; id: string };

interface Op {
  kind: 'add' | 'update' | 'remove';
  pageId: string;
  elementId: string;
  before: StoredElement | null;
  after: StoredElement | null;
  title: string;
}

interface Stack { undo: Op[]; redo: Op[] }

const TYPE_NAMES: Record<string, string> = { rect: 'rectangle', ellipse: 'ellipse', line: 'line', pen: 'stroke', text: 'text' };
export const opTitle = (kind: Op['kind'], type: string) =>
  `${kind === 'add' ? 'Add' : kind === 'update' ? 'Move' : 'Erase'} ${TYPE_NAMES[type] ?? type}`;

const toDto = (el: StoredElement) => {
  const { id, type, ...props } = el;
  return { id, type, props };
};

@Injectable()
export class HistoryService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly elements: ElementsService,
  ) {}

  private async load(boardId: string, clientId: string): Promise<Stack> {
    const row = await this.prisma.undoStack.findUnique({ where: { boardId_clientId: { boardId, clientId } } });
    return {
      undo: (row?.undo as unknown as Op[]) ?? [],
      redo: (row?.redo as unknown as Op[]) ?? [],
    };
  }

  private async save(boardId: string, clientId: string, s: Stack) {
    const data = {
      undo: s.undo as unknown as Prisma.InputJsonValue,
      redo: s.redo as unknown as Prisma.InputJsonValue,
    };
    await this.prisma.undoStack.upsert({
      where: { boardId_clientId: { boardId, clientId } },
      create: { boardId, clientId, ...data },
      update: data,
    });
  }

  private async clean(boardId: string, clientId: string, s: Stack): Promise<Stack> {
    const ids = [...new Set([...s.undo, ...s.redo].map((o) => o.elementId))];
    const meta = await this.elements.meta(ids);
    console.log({boardId});
    const ok = (o: Op, stack: 'undo' | 'redo') => {
      const el = meta.get(o.elementId);
      if (!el || el.updatedBy !== clientId) return false;
      const expectDeleted = stack === 'undo' ? o.kind === 'remove' : o.kind === 'add';
      return el.deleted === expectDeleted;
    };
    return { undo: s.undo.filter((o) => ok(o, 'undo')), redo: s.redo.filter((o) => ok(o, 'redo')) };
  }

  async record(boardId: string, clientId: string, op: Op) {
    const s = await this.load(boardId, clientId);
    s.undo.push(op);
    s.redo = [];
    await this.save(boardId, clientId, s);
  }

async state(boardId: string, clientId: string) {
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

  async undo(boardId: string, clientId: string): Promise<{ title: string; action: Change } | null> {
    const s = await this.clean(boardId, clientId, await this.load(boardId, clientId));
    const op = s.undo.pop();
    if (!op) {
      await this.save(boardId, clientId, s);
      return null;
    }
    let action: Change;
    if (op.kind === 'add') {
      await this.elements.remove(op.elementId, clientId);
      action = { type: 'removed', id: op.elementId };
    } else {
      await this.elements.upsert(op.pageId, toDto(op.before!), clientId);
      action = { type: 'added', element: op.before! };
    }
    s.redo.push(op);
    await this.save(boardId, clientId, s);
    return { title: op.title, action };
  }

  async redo(boardId: string, clientId: string): Promise<{ title: string; action: Change } | null> {
    const s = await this.clean(boardId, clientId, await this.load(boardId, clientId));
    const op = s.redo.pop();
    if (!op) {
      await this.save(boardId, clientId, s);
      return null;
    }
    let action: Change;
    if (op.kind === 'remove') {
      await this.elements.remove(op.elementId, clientId);
      action = { type: 'removed', id: op.elementId };
    } else {
      await this.elements.upsert(op.pageId, toDto(op.after!), clientId);
      action = { type: 'added', element: op.after! };
    }
    s.undo.push(op);
    await this.save(boardId, clientId, s);
    return { title: op.title, action };
  }
}