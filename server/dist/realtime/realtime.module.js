var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
import { Module } from '@nestjs/common';
import { ElementsModule } from '../elements/elements.module.js';
import { ActionsModule } from '../actions/actions.module.js';
import { BoardsModule } from '../boards/boards.module.js';
import { BoardsGateway } from './boards.gateway.js';
import { HistoryService } from './history.service.js';
let RealtimeModule = class RealtimeModule {
};
RealtimeModule = __decorate([
    Module({ imports: [ElementsModule, ActionsModule, BoardsModule], providers: [BoardsGateway, HistoryService] })
], RealtimeModule);
export { RealtimeModule };
//# sourceMappingURL=realtime.module.js.map