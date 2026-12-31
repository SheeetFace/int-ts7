import { OnGatewayDisconnect } from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { ElementsService } from '../elements/elements.service.js';
import { UpsertElementDto } from '../elements/dto.js';
import { ActionsService } from '../actions/actions.service.js';
import { BoardsService } from '../boards/boards.service.js';
import { HistoryService } from './history.service.js';
export declare class BoardsGateway implements OnGatewayDisconnect {
    private readonly elements;
    private readonly history;
    private readonly actions;
    private readonly boards;
    server: Server;
    private readonly rooms;
    private readonly drafts;
    constructor(elements: ElementsService, history: HistoryService, actions: ActionsService, boards: BoardsService);
    private user;
    private presence;
    private broadcast;
    private sendState;
    private refreshRoom;
    private log;
    private clearDraft;
    join(socket: Socket, boardId: string): Promise<void>;
    add(socket: Socket, body: {
        boardId: string;
        pageId: string;
        element: UpsertElementDto;
    }): Promise<void>;
    remove(socket: Socket, body: {
        boardId: string;
        elementId: string;
    }): Promise<void>;
    undo(socket: Socket, body: {
        boardId: string;
    }): Promise<void>;
    redo(socket: Socket, body: {
        boardId: string;
    }): Promise<void>;
    cursor(socket: Socket, body: {
        boardId: string;
        x: number | null;
        y: number | null;
    }): void;
    draft(socket: Socket, body: {
        boardId: string;
        element: {
            id: string;
        };
    }): void;
    draftEnd(socket: Socket, body: {
        boardId: string;
        elementId: string;
    }): void;
    handleDisconnect(socket: Socket): void;
}
