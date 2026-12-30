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
    versionAfter: number;
    title: string;
}
export declare const opTitle: (kind: Op["kind"], type: string) => string;
export declare class HistoryService {
    private readonly stacks;
    private get;
    record(socketId: string, op: Op): void;
    state(socketId: string): {
        canUndo: boolean;
        canRedo: boolean;
        undoTitle: string | null;
        redoTitle: string | null;
    };
    clear(socketId: string): void;
    undo(socketId: string, elements: ElementsService): Promise<{
        title: string;
        action: Change;
    } | null>;
    redo(socketId: string, elements: ElementsService): Promise<{
        title: string;
        action: Change;
    } | null>;
}
export {};
