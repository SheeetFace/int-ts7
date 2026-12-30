import { OnGatewayDisconnect } from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { ElementsService } from '../elements/elements.service.js';
import { UpsertElementDto } from '../elements/dto.js';
import { HistoryService } from './history.service.js';
export declare class BoardsGateway implements OnGatewayDisconnect {
    private readonly elements;
    private readonly history;
    server: Server;
    private readonly rooms;
    constructor(elements: ElementsService, history: HistoryService);
    private user;
    private presence;
    private broadcast;
    private sendState;
    join(socket: Socket, boardId: string): void;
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
    handleDisconnect(socket: Socket): void;
}
