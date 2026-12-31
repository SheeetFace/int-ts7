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
import { ActionsService } from '../actions/actions.service.js';
import { BoardsService } from '../boards/boards.service.js';
import { HistoryService, opTitle } from './history.service.js';
let BoardsGateway = class BoardsGateway {
    elements;
    history;
    actions;
    boards;
    server;
    rooms = new Map();
    drafts = new Map();
    constructor(elements, history, actions, boards) {
        this.elements = elements;
        this.history = history;
        this.actions = actions;
        this.boards = boards;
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
    broadcast(boardId, action) {
        if (action.type === 'added')
            this.server.to(boardId).emit('element:added', { boardId, element: action.element });
        else
            this.server.to(boardId).emit('element:removed', { boardId, id: action.id });
    }
    async sendState(socket) {
        const boardId = socket.data.boardId;
        if (!boardId)
            return;
        socket.emit('undo:state', await this.history.state(boardId, this.user(socket).clientId));
    }
    async refreshRoom(boardId) {
        const sockets = await this.server.in(boardId).fetchSockets();
        await Promise.all(sockets.map(async (s) => {
            const clientId = s.handshake.auth.clientId ?? s.id;
            s.emit('undo:state', await this.history.state(boardId, clientId));
        }));
    }
    async log(socket, boardId, type, elementId, title) {
        const u = this.user(socket);
        const action = await this.actions.record({ boardId, sessionId: u.clientId, nickname: u.nickname, type, elementId, title });
        this.server.to(boardId).emit('action:logged', { boardId, action });
    }
    clearDraft(socket) {
        const draft = this.drafts.get(socket.id);
        if (!draft)
            return;
        this.drafts.delete(socket.id);
        this.server.to(draft.boardId).emit('draft:ended', { id: draft.elementId });
    }
    async join(socket, boardId) {
        for (const room of socket.rooms) {
            if (room === socket.id)
                continue;
            socket.leave(room);
            const map = this.rooms.get(room);
            if (map?.delete(socket.id)) {
                if (map.size === 0)
                    this.rooms.delete(room);
                this.presence(room);
            }
            this.server.to(room).emit('cursor:left', { id: socket.id });
        }
        this.clearDraft(socket);
        socket.data.boardId = boardId;
        socket.join(boardId);
        const map = this.rooms.get(boardId) ?? new Map();
        map.set(socket.id, this.user(socket));
        this.rooms.set(boardId, map);
        this.presence(boardId);
        try {
            socket.emit('board:snapshot', await this.boards.findOne(boardId));
        }
        catch {
            socket.emit('board:missing', { boardId });
        }
        await this.sendState(socket);
    }
    async add(socket, body) {
        const by = this.user(socket).clientId;
        const element = { id: body.element.id, type: body.element.type, ...body.element.props };
        this.drafts.delete(socket.id);
        socket.to(body.boardId).emit('element:added', { boardId: body.boardId, element });
        try {
            const before = await this.elements.state(body.element.id);
            const kind = !before || before.deleted ? 'add' : 'update';
            const { element: saved } = await this.elements.upsert(body.pageId, body.element, by);
            await this.history.record(body.boardId, by, {
                kind,
                pageId: body.pageId,
                elementId: body.element.id,
                before: kind === 'add' ? null : before.element,
                after: saved,
                title: opTitle(kind, body.element.type),
            });
            await this.log(socket, body.boardId, kind === 'add' ? 'add' : 'move', body.element.id, opTitle(kind, body.element.type));
            await this.refreshRoom(body.boardId);
        }
        catch {
            this.server.to(body.boardId).emit('sync:error');
        }
    }
    async remove(socket, body) {
        const by = this.user(socket).clientId;
        socket.to(body.boardId).emit('element:removed', { boardId: body.boardId, id: body.elementId });
        try {
            const before = await this.elements.state(body.elementId);
            if (!before || before.deleted)
                return;
            await this.elements.remove(body.elementId, by);
            await this.history.record(body.boardId, by, {
                kind: 'remove',
                pageId: before.pageId,
                elementId: body.elementId,
                before: before.element,
                after: null,
                title: opTitle('remove', before.element.type),
            });
            await this.log(socket, body.boardId, 'erase', body.elementId, opTitle('remove', before.element.type));
            await this.refreshRoom(body.boardId);
        }
        catch {
            this.server.to(body.boardId).emit('sync:error');
        }
    }
    async undo(socket, body) {
        try {
            const result = await this.history.undo(body.boardId, this.user(socket).clientId);
            if (result) {
                this.broadcast(body.boardId, result.action);
                const elementId = result.action.type === 'added' ? result.action.element.id : result.action.id;
                await this.log(socket, body.boardId, 'undo', elementId, `Undo: ${result.title}`);
                socket.emit('action:done', { mode: 'undo', title: result.title });
            }
            await this.refreshRoom(body.boardId);
        }
        catch {
            socket.emit('sync:error');
        }
    }
    async redo(socket, body) {
        try {
            const result = await this.history.redo(body.boardId, this.user(socket).clientId);
            if (result) {
                this.broadcast(body.boardId, result.action);
                const elementId = result.action.type === 'added' ? result.action.element.id : result.action.id;
                await this.log(socket, body.boardId, 'redo', elementId, `Redo: ${result.title}`);
                socket.emit('action:done', { mode: 'redo', title: result.title });
            }
            await this.refreshRoom(body.boardId);
        }
        catch {
            socket.emit('sync:error');
        }
    }
    cursor(socket, body) {
        const user = this.rooms.get(body.boardId)?.get(socket.id);
        if (!user)
            return;
        socket.to(body.boardId).emit('cursor:moved', { id: socket.id, user, x: body.x, y: body.y });
    }
    draft(socket, body) {
        if (!this.rooms.get(body.boardId)?.has(socket.id))
            return;
        this.drafts.set(socket.id, { boardId: body.boardId, elementId: body.element.id });
        socket.to(body.boardId).emit('draft:updated', { element: body.element });
    }
    draftEnd(socket, body) {
        this.drafts.delete(socket.id);
        socket.to(body.boardId).emit('draft:ended', { id: body.elementId });
    }
    handleDisconnect(socket) {
        this.clearDraft(socket);
        for (const [boardId, map] of this.rooms) {
            if (map.delete(socket.id)) {
                if (map.size === 0)
                    this.rooms.delete(boardId);
                this.presence(boardId);
                this.server.to(boardId).emit('cursor:left', { id: socket.id });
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
    __metadata("design:returntype", Promise)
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
__decorate([
    SubscribeMessage('undo:request'),
    __param(0, ConnectedSocket()),
    __param(1, MessageBody()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Socket, Object]),
    __metadata("design:returntype", Promise)
], BoardsGateway.prototype, "undo", null);
__decorate([
    SubscribeMessage('redo:request'),
    __param(0, ConnectedSocket()),
    __param(1, MessageBody()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Socket, Object]),
    __metadata("design:returntype", Promise)
], BoardsGateway.prototype, "redo", null);
__decorate([
    SubscribeMessage('cursor:move'),
    __param(0, ConnectedSocket()),
    __param(1, MessageBody()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Socket, Object]),
    __metadata("design:returntype", void 0)
], BoardsGateway.prototype, "cursor", null);
__decorate([
    SubscribeMessage('draft:update'),
    __param(0, ConnectedSocket()),
    __param(1, MessageBody()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Socket, Object]),
    __metadata("design:returntype", void 0)
], BoardsGateway.prototype, "draft", null);
__decorate([
    SubscribeMessage('draft:end'),
    __param(0, ConnectedSocket()),
    __param(1, MessageBody()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Socket, Object]),
    __metadata("design:returntype", void 0)
], BoardsGateway.prototype, "draftEnd", null);
BoardsGateway = __decorate([
    WebSocketGateway({ cors: { origin: true } }),
    __metadata("design:paramtypes", [ElementsService,
        HistoryService,
        ActionsService,
        BoardsService])
], BoardsGateway);
export { BoardsGateway };
//# sourceMappingURL=boards.gateway.js.map