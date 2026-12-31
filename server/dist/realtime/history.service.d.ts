import { PrismaService } from '../prisma/prisma.service.js';
import { ElementsService } from '../elements/elements.service.js';
export type StoredElement = {
    id: string;
    type: string;
} & Record<string, unknown>;
export type Change = {
    type: 'added';
    element: StoredElement;
} | {
    type: 'removed';
    id: string;
};
interface Op {
    kind: 'add' | 'update' | 'remove';
    pageId: string;
    elementId: string;
    before: StoredElement | null;
    after: StoredElement | null;
    title: string;
}
export declare const opTitle: (kind: Op["kind"], type: string) => string;
export declare class HistoryService {
    private readonly prisma;
    private readonly elements;
    constructor(prisma: PrismaService, elements: ElementsService);
    private load;
    private save;
    private clean;
    record(boardId: string, clientId: string, op: Op): Promise<void>;
    state(boardId: string, clientId: string): Promise<{
        canUndo: boolean;
        canRedo: boolean;
        undoTitle: string | null;
        redoTitle: string | null;
    }>;
    undo(boardId: string, clientId: string): Promise<{
        title: string;
        action: Change;
    } | null>;
    redo(boardId: string, clientId: string): Promise<{
        title: string;
        action: Change;
    } | null>;
}
export {};
