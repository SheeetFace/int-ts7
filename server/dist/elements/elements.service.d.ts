import { PrismaService } from '../prisma/prisma.service.js';
import { UpsertElementDto } from './dto.js';
export declare class ElementsService {
    private readonly prisma;
    constructor(prisma: PrismaService);
    upsert(pageId: string, dto: UpsertElementDto): Promise<{
        id: string;
        type: string;
    }>;
    remove(id: string): Promise<{
        id: string;
    }>;
}
