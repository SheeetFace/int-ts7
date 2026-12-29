import { ElementsService } from './elements.service.js';
import { UpsertElementDto } from './dto.js';
export declare class ElementsController {
    private readonly elements;
    constructor(elements: ElementsService);
    upsert(pageId: string, dto: UpsertElementDto): Promise<{
        id: string;
        type: string;
    }>;
    remove(id: string): Promise<{
        id: string;
    }>;
}
