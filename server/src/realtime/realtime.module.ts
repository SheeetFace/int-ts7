import { Module } from '@nestjs/common';
import { ElementsModule } from '../elements/elements.module.js';
import { ActionsModule } from '../actions/actions.module.js';
import { BoardsGateway } from './boards.gateway.js';
import { HistoryService } from './history.service.js';

@Module({ imports: [ElementsModule, ActionsModule], providers: [BoardsGateway, HistoryService] })
export class RealtimeModule {}