import { ActionsService } from './actions.service.js';
export declare class ActionsController {
    private readonly actions;
    constructor(actions: ActionsService);
    list(id: string): Promise<{
        id: string;
        nickname: string;
        type: string;
        title: string;
        createdAt: number;
    }[]>;
}
