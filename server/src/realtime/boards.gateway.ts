import {
  ConnectedSocket, MessageBody, OnGatewayDisconnect, SubscribeMessage,
  WebSocketGateway, WebSocketServer,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { ElementsService } from '../elements/elements.service.js';
import { UpsertElementDto } from '../elements/dto.js';
import { ActionsService } from '../actions/actions.service.js';
import { Change, HistoryService, opTitle } from './history.service.js';

interface User { id: string; clientId: string; nickname: string; color: string }

@WebSocketGateway({ cors: { origin: true } })
export class BoardsGateway implements OnGatewayDisconnect {
  @WebSocketServer() server!: Server;
  private readonly rooms = new Map<string, Map<string, User>>();

  constructor(
    private readonly elements: ElementsService,
    private readonly history: HistoryService,
    private readonly actions: ActionsService,
  ) {}

  private user(socket: Socket): User {
    const a = socket.handshake.auth as Partial<User>;
    return {
      id: socket.id,
      clientId: a.clientId ?? socket.id,
      nickname: a.nickname ?? 'Anon',
      color: a.color ?? '#D6B995',
    };
  }

  private presence(boardId: string) {
    this.server.to(boardId).emit('presence', [...(this.rooms.get(boardId)?.values() ?? [])]);
  }

  private broadcast(boardId: string, action: Change) {
    if (action.type === 'added') this.server.to(boardId).emit('element:added', { boardId, element: action.element });
    else this.server.to(boardId).emit('element:removed', { boardId, id: action.id });
  }

  private sendState(socket: Socket) {
    socket.emit('undo:state', this.history.state(socket.id));
  }

  private async log(socket: Socket, boardId: string, type: string, elementId: string, title: string) {
    const u = this.user(socket);
    const action = await this.actions.record({ boardId, sessionId: u.clientId, nickname: u.nickname, type, elementId, title });
    this.server.to(boardId).emit('action:logged', { boardId, action });
  }

  @SubscribeMessage('board:join')
  join(@ConnectedSocket() socket: Socket, @MessageBody() boardId: string) {
    for (const room of socket.rooms) if (room !== socket.id) socket.leave(room);
    socket.join(boardId);
    const map = this.rooms.get(boardId) ?? new Map<string, User>();
    map.set(socket.id, this.user(socket));
    this.rooms.set(boardId, map);
    this.presence(boardId);
    this.sendState(socket);
  }

  @SubscribeMessage('element:add')
  async add(
    @ConnectedSocket() socket: Socket,
    @MessageBody() body: { boardId: string; pageId: string; element: UpsertElementDto },
  ) {
    try {
      const before = await this.elements.state(body.element.id);
      const kind = !before || before.deleted ? 'add' : 'update';
      const { element, version } = await this.elements.upsert(body.pageId, body.element);
      this.history.record(socket.id, {
        kind,
        pageId: body.pageId,
        elementId: body.element.id,
        before: kind === 'add' ? null : before!.element,
        after: element,
        versionAfter: version,
        title: opTitle(kind, body.element.type),
      });
      socket.to(body.boardId).emit('element:added', { boardId: body.boardId, element });
      await this.log(socket, body.boardId, kind === 'add' ? 'add' : 'move', body.element.id, opTitle(kind, body.element.type));
      this.sendState(socket);
    } catch {
      socket.emit('sync:error');
    }
  }

  @SubscribeMessage('element:remove')
  async remove(
    @ConnectedSocket() socket: Socket,
    @MessageBody() body: { boardId: string; elementId: string },
  ) {
    try {
      const before = await this.elements.state(body.elementId);
      if (!before || before.deleted) return;
      const { version } = await this.elements.remove(body.elementId);
      this.history.record(socket.id, {
        kind: 'remove',
        pageId: before.pageId,
        elementId: body.elementId,
        before: before.element,
        after: null,
        versionAfter: version,
        title: opTitle('remove', before.element.type),
      });
      socket.to(body.boardId).emit('element:removed', { boardId: body.boardId, id: body.elementId });
      await this.log(socket, body.boardId, 'erase', body.elementId, opTitle('remove', before.element.type));
      this.sendState(socket);
    } catch {
      socket.emit('sync:error');
    }
  }

  @SubscribeMessage('undo:request')
  async undo(@ConnectedSocket() socket: Socket, @MessageBody() body: { boardId: string }) {
    const result = await this.history.undo(socket.id, this.elements);
    if (result) {
      this.broadcast(body.boardId, result.action);
      const elementId = result.action.type === 'added' ? result.action.element.id : result.action.id;
      await this.log(socket, body.boardId, 'undo', elementId, `Undo: ${result.title}`);
      socket.emit('action:done', { mode: 'undo', title: result.title });
    }
    this.sendState(socket);
  }

  @SubscribeMessage('redo:request')
  async redo(@ConnectedSocket() socket: Socket, @MessageBody() body: { boardId: string }) {
    const result = await this.history.redo(socket.id, this.elements);
    if (result) {
      this.broadcast(body.boardId, result.action);
      const elementId = result.action.type === 'added' ? result.action.element.id : result.action.id;
      await this.log(socket, body.boardId, 'redo', elementId, `Redo: ${result.title}`);
      socket.emit('action:done', { mode: 'redo', title: result.title });
    }
    this.sendState(socket);
  }

  handleDisconnect(socket: Socket) {
    this.history.clear(socket.id);
    for (const [boardId, map] of this.rooms) {
      if (map.delete(socket.id)) {
        if (map.size === 0) this.rooms.delete(boardId);
        this.presence(boardId);
      }
    }
  }
}