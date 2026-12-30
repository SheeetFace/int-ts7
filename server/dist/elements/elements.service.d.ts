import { PrismaService } from '../prisma/prisma.service.js';
import { UpsertElementDto } from './dto.js';
export declare class ElementsService {
    private readonly prisma;
    constructor(prisma: PrismaService);
    upsert(pageId: string, dto: UpsertElementDto): Promise<{
        element: {
            id: string;
            type: string;
        };
        version: number;
    }>;
    remove(id: string): Promise<{
        element: {
            id: string;
            type: string;
        };
        version: number;
    }>;
    state(id: string): Promise<{
        pageId: string;
        version: number;
        deleted: boolean;
        element: {
            id: string;
            type: string;
        };
    } | null>;
}
