import {
  ConnectedSocket, MessageBody, OnGatewayDisconnect, SubscribeMessage,
  WebSocketGateway, WebSocketServer,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { ElementsService } from '../elements/elements.service.js';
import { UpsertElementDto } from '../elements/dto.js';

interface User { id: string; clientId: string; nickname: string; color: string }

@WebSocketGateway({ cors: { origin: true } })
export class BoardsGateway implements OnGatewayDisconnect {
  @WebSocketServer() server!: Server;
  private readonly rooms = new Map<string, Map<string, User>>();

  constructor(private readonly elements: ElementsService) {}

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

  @SubscribeMessage('board:join')
  join(@ConnectedSocket() socket: Socket, @MessageBody() boardId: string) {
    for (const room of socket.rooms) if (room !== socket.id) socket.leave(room);
    socket.join(boardId);
    const map = this.rooms.get(boardId) ?? new Map<string, User>();
    map.set(socket.id, this.user(socket));
    this.rooms.set(boardId, map);
    this.presence(boardId);
  }

  @SubscribeMessage('element:add')
  async add(
    @ConnectedSocket() socket: Socket,
    @MessageBody() body: { boardId: string; pageId: string; element: UpsertElementDto },
  ) {
    try {
      const element = await this.elements.upsert(body.pageId, body.element);
      socket.to(body.boardId).emit('element:added', { boardId: body.boardId, element });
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
      await this.elements.remove(body.elementId);
      socket.to(body.boardId).emit('element:removed', { boardId: body.boardId, id: body.elementId });
    } catch {
      socket.emit('sync:error');
    }
  }

  handleDisconnect(socket: Socket) {
    for (const [boardId, map] of this.rooms) {
      if (map.delete(socket.id)) {
        if (map.size === 0) this.rooms.delete(boardId);
        this.presence(boardId);
      }
    }
  }
}