import {
  ConnectedSocket, MessageBody, OnGatewayDisconnect, SubscribeMessage,
  WebSocketGateway, WebSocketServer,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { ElementsService } from '../elements/elements.service.js';
import { UpsertElementDto } from '../elements/dto.js';
import { ActionsService } from '../actions/actions.service.js';
import { BoardsService } from '../boards/boards.service.js';
import { Change, HistoryService, opTitle } from './history.service.js';

interface User { id: string; clientId: string; nickname: string; color: string }

@WebSocketGateway({ cors: { origin: true } })
export class BoardsGateway implements OnGatewayDisconnect {
  @WebSocketServer() server!: Server;
  private readonly rooms = new Map<string, Map<string, User>>();
  private readonly drafts = new Map<string, { boardId: string; elementId: string }>();

  constructor(
    private readonly elements: ElementsService,
    private readonly history: HistoryService,
    private readonly actions: ActionsService,
    private readonly boards: BoardsService,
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

  private async sendState(socket: Socket) {
    const boardId = socket.data.boardId as string | undefined;
    if (!boardId) return;
    socket.emit('undo:state', await this.history.state(boardId, this.user(socket).clientId));
  }

  private async refreshRoom(boardId: string) {
    const sockets = await this.server.in(boardId).fetchSockets();
    await Promise.all(
      sockets.map(async (s) => {
        const clientId = (s.handshake.auth as Partial<User>).clientId ?? s.id;
        s.emit('undo:state', await this.history.state(boardId, clientId));
      }),
    );
  }

  private async log(socket: Socket, boardId: string, type: string, elementId: string, title: string) {
    const u = this.user(socket);
    const action = await this.actions.record({ boardId, sessionId: u.clientId, nickname: u.nickname, type, elementId, title });
    this.server.to(boardId).emit('action:logged', { boardId, action });
  }

  private clearDraft(socket: Socket) {
    const draft = this.drafts.get(socket.id);
    if (!draft) return;
    this.drafts.delete(socket.id);
    this.server.to(draft.boardId).emit('draft:ended', { id: draft.elementId });
  }

  @SubscribeMessage('board:join')
  async join(@ConnectedSocket() socket: Socket, @MessageBody() boardId: string) {
    for (const room of socket.rooms) {
      if (room === socket.id) continue;
      socket.leave(room);
      const map = this.rooms.get(room);
      if (map?.delete(socket.id)) {
        if (map.size === 0) this.rooms.delete(room);
        this.presence(room);
      }
      this.server.to(room).emit('cursor:left', { id: socket.id });
    }
    this.clearDraft(socket);
    socket.data.boardId = boardId;
    socket.join(boardId);
    const map = this.rooms.get(boardId) ?? new Map<string, User>();
    map.set(socket.id, this.user(socket));
    this.rooms.set(boardId, map);
    this.presence(boardId);
    try {
      socket.emit('board:snapshot', await this.boards.findOne(boardId));
    } catch {
      socket.emit('board:missing', { boardId });
    }
    await this.sendState(socket);
  }

  @SubscribeMessage('element:add')
  async add(
    @ConnectedSocket() socket: Socket,
    @MessageBody() body: { boardId: string; pageId: string; element: UpsertElementDto },
  ) {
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
        before: kind === 'add' ? null : before!.element,
        after: saved,
        title: opTitle(kind, body.element.type),
      });
      await this.log(socket, body.boardId, kind === 'add' ? 'add' : 'move', body.element.id, opTitle(kind, body.element.type));
      await this.refreshRoom(body.boardId);
    } catch {
      this.server.to(body.boardId).emit('sync:error');
    }
  }

  @SubscribeMessage('element:remove')
  async remove(
    @ConnectedSocket() socket: Socket,
    @MessageBody() body: { boardId: string; elementId: string },
  ) {
    const by = this.user(socket).clientId;
    socket.to(body.boardId).emit('element:removed', { boardId: body.boardId, id: body.elementId });
    try {
      const before = await this.elements.state(body.elementId);
      if (!before || before.deleted) return;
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
    } catch {
      this.server.to(body.boardId).emit('sync:error');
    }
  }

  @SubscribeMessage('undo:request')
  async undo(@ConnectedSocket() socket: Socket, @MessageBody() body: { boardId: string }) {
    try {
      const result = await this.history.undo(body.boardId, this.user(socket).clientId);
      if (result) {
        this.broadcast(body.boardId, result.action);
        const elementId = result.action.type === 'added' ? result.action.element.id : result.action.id;
        await this.log(socket, body.boardId, 'undo', elementId, `Undo: ${result.title}`);
        socket.emit('action:done', { mode: 'undo', title: result.title });
      }
      await this.refreshRoom(body.boardId);
    } catch {
      socket.emit('sync:error');
    }
  }

  @SubscribeMessage('redo:request')
  async redo(@ConnectedSocket() socket: Socket, @MessageBody() body: { boardId: string }) {
    try {
      const result = await this.history.redo(body.boardId, this.user(socket).clientId);
      if (result) {
        this.broadcast(body.boardId, result.action);
        const elementId = result.action.type === 'added' ? result.action.element.id : result.action.id;
        await this.log(socket, body.boardId, 'redo', elementId, `Redo: ${result.title}`);
        socket.emit('action:done', { mode: 'redo', title: result.title });
      }
      await this.refreshRoom(body.boardId);
    } catch {
      socket.emit('sync:error');
    }
  }

  @SubscribeMessage('cursor:move')
  cursor(
    @ConnectedSocket() socket: Socket,
    @MessageBody() body: { boardId: string; x: number | null; y: number | null },
  ) {
    const user = this.rooms.get(body.boardId)?.get(socket.id);
    if (!user) return;
    socket.to(body.boardId).emit('cursor:moved', { id: socket.id, user, x: body.x, y: body.y });
  }

  @SubscribeMessage('draft:update')
  draft(
    @ConnectedSocket() socket: Socket,
    @MessageBody() body: { boardId: string; element: { id: string } },
  ) {
    if (!this.rooms.get(body.boardId)?.has(socket.id)) return;
    this.drafts.set(socket.id, { boardId: body.boardId, elementId: body.element.id });
    socket.to(body.boardId).emit('draft:updated', { element: body.element });
  }

  @SubscribeMessage('draft:end')
  draftEnd(
    @ConnectedSocket() socket: Socket,
    @MessageBody() body: { boardId: string; elementId: string },
  ) {
    this.drafts.delete(socket.id);
    socket.to(body.boardId).emit('draft:ended', { id: body.elementId });
  }

  handleDisconnect(socket: Socket) {
    this.clearDraft(socket);
    for (const [boardId, map] of this.rooms) {
      if (map.delete(socket.id)) {
        if (map.size === 0) this.rooms.delete(boardId);
        this.presence(boardId);
        this.server.to(boardId).emit('cursor:left', { id: socket.id });
      }
    }
  }
}