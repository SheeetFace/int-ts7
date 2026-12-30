import { Module } from '@nestjs/common';
import { ElementsModule } from '../elements/elements.module.js';
import { BoardsGateway } from './boards.gateway.js';
import { HistoryService } from './history.service.js';

@Module({ imports: [ElementsModule], providers: [BoardsGateway, HistoryService] })
export class RealtimeModule {}