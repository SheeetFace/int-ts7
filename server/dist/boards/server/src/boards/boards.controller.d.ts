import { BoardsService } from './boards.service.js';
import { CreateBoardDto } from '../../../dto.js';
export declare class BoardsController {
    private readonly boards;
    constructor(boards: BoardsService);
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
    create(dto: CreateBoardDto): Promise<{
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
    rename(id: string, dto: CreateBoardDto): Promise<{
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
