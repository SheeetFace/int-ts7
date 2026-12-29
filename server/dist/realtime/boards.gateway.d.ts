import { OnGatewayDisconnect } from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { ElementsService } from '../elements/elements.service.js';
import { UpsertElementDto } from '../elements/dto.js';
export declare class BoardsGateway implements OnGatewayDisconnect {
    private readonly elements;
    server: Server;
    private readonly rooms;
    constructor(elements: ElementsService);
    private user;
    private presence;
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
    handleDisconnect(socket: Socket): void;
}
