import { Module } from '@nestjs/common';
import { ElementsModule } from '../elements/elements.module.js';
import { BoardsGateway } from './boards.gateway.js';

@Module({ imports: [ElementsModule], providers: [BoardsGateway] })
export class RealtimeModule {}