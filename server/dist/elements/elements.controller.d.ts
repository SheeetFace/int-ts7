import { ElementsService } from './elements.service.js';
import { UpsertElementDto } from './dto.js';
export declare class ElementsController {
    private readonly elements;
    constructor(elements: ElementsService);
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
}
