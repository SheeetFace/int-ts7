import { PrismaService } from '../../../../prisma/prisma.service.js';
export declare class BoardsService {
    private readonly prisma;
    constructor(prisma: PrismaService);
    private map;
    private ensureExists;
    list(): Promise<{
        id: string;
        name: string;
        createdAt: number;
        pages: {
            id: string;
            name: string;
            elements: {
                id: string;
                type: string;
            }[];
        }[];
    }[]>;
    create(name: string): Promise<{
        id: string;
        name: string;
        createdAt: number;
        pages: {
            id: string;
            name: string;
            elements: {
                id: string;
                type: string;
            }[];
        }[];
    }>;
    findOne(id: string): Promise<{
        id: string;
        name: string;
        createdAt: number;
        pages: {
            id: string;
            name: string;
            elements: {
                id: string;
                type: string;
            }[];
        }[];
    }>;
    rename(id: string, name: string): Promise<{
        id: string;
        name: string;
        createdAt: number;
        pages: {
            id: string;
            name: string;
            elements: {
                id: string;
                type: string;
            }[];
        }[];
    }>;
    remove(id: string): Promise<{
        id: string;
    }>;
}
