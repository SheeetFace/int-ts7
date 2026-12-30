import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';

interface RecordInput {
  boardId: string;
  sessionId: string;
  nickname: string;
  type: string;
  elementId: string;
  title: string;
}

const map = (a: { id: string; nickname: string; type: string; title: string; createdAt: Date }) => ({
  id: a.id,
  nickname: a.nickname,
  type: a.type,
  title: a.title,
  createdAt: a.createdAt.getTime(),
});

@Injectable()
export class ActionsService {
  constructor(private readonly prisma: PrismaService) {}

  async record(input: RecordInput) {
    const action = await this.prisma.action.create({ data: input });
    return map(action);
  }

  async list(boardId: string) {
    const actions = await this.prisma.action.findMany({
      where: { boardId },
      orderBy: { createdAt: 'desc' },
      take: 100,
    });
    return actions.map(map);
  }
}