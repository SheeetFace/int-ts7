var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
import { ConnectedSocket, MessageBody, SubscribeMessage, WebSocketGateway, WebSocketServer, } from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { ElementsService } from '../elements/elements.service.js';
let BoardsGateway = class BoardsGateway {
    elements;
    server;
    rooms = new Map();
    constructor(elements) {
        this.elements = elements;
    }
    user(socket) {
        const a = socket.handshake.auth;
        return {
            id: socket.id,
            clientId: a.clientId ?? socket.id,
            nickname: a.nickname ?? 'Anon',
            color: a.color ?? '#D6B995',
        };
    }
    presence(boardId) {
        this.server.to(boardId).emit('presence', [...(this.rooms.get(boardId)?.values() ?? [])]);
    }
    join(socket, boardId) {
        for (const room of socket.rooms)
            if (room !== socket.id)
                socket.leave(room);
        socket.join(boardId);
        const map = this.rooms.get(boardId) ?? new Map();
        map.set(socket.id, this.user(socket));
        this.rooms.set(boardId, map);
        this.presence(boardId);
    }
    async add(socket, body) {
        try {
            const element = await this.elements.upsert(body.pageId, body.element);
            socket.to(body.boardId).emit('element:added', { boardId: body.boardId, element });
        }
        catch {
            socket.emit('sync:error');
        }
    }
    async remove(socket, body) {
        try {
            await this.elements.remove(body.elementId);
            socket.to(body.boardId).emit('element:removed', { boardId: body.boardId, id: body.elementId });
        }
        catch {
            socket.emit('sync:error');
        }
    }
    handleDisconnect(socket) {
        for (const [boardId, map] of this.rooms) {
            if (map.delete(socket.id)) {
                if (map.size === 0)
                    this.rooms.delete(boardId);
                this.presence(boardId);
            }
        }
    }
};
__decorate([
    WebSocketServer(),
    __metadata("design:type", Server)
], BoardsGateway.prototype, "server", void 0);
__decorate([
    SubscribeMessage('board:join'),
    __param(0, ConnectedSocket()),
    __param(1, MessageBody()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Socket, String]),
    __metadata("design:returntype", void 0)
], BoardsGateway.prototype, "join", null);
__decorate([
    SubscribeMessage('element:add'),
    __param(0, ConnectedSocket()),
    __param(1, MessageBody()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Socket, Object]),
    __metadata("design:returntype", Promise)
], BoardsGateway.prototype, "add", null);
__decorate([
    SubscribeMessage('element:remove'),
    __param(0, ConnectedSocket()),
    __param(1, MessageBody()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Socket, Object]),
    __metadata("design:returntype", Promise)
], BoardsGateway.prototype, "remove", null);
BoardsGateway = __decorate([
    WebSocketGateway({ cors: { origin: true } }),
    __metadata("design:paramtypes", [ElementsService])
], BoardsGateway);
export { BoardsGateway };
//# sourceMappingURL=boards.gateway.js.map