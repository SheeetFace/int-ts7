import { PrismaService } from '../prisma/prisma.service.js';
interface RecordInput {
    boardId: string;
    sessionId: string;
    nickname: string;
    type: string;
    elementId: string;
    title: string;
}
export declare class ActionsService {
    private readonly prisma;
    constructor(prisma: PrismaService);
    record(input: RecordInput): Promise<{
        id: string;
        nickname: string;
        type: string;
        title: string;
        createdAt: number;
    }>;
    list(boardId: string): Promise<{
        id: string;
        nickname: string;
        type: string;
        title: string;
        createdAt: number;
    }[]>;
}
export {};
