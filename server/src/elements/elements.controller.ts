import { Module } from '@nestjs/common';
import { ElementsService } from './elements.service.js';

@Module({ providers: [ElementsService], exports: [ElementsService] })
export class ElementsModule {}