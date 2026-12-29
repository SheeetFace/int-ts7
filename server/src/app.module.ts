import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ServeStaticModule } from '@nestjs/serve-static';
import { existsSync } from 'fs';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';
import { PrismaModule } from './prisma/prisma.module.js';
import { BoardsModule } from './boards/boards.module.js';
import { ElementsModule } from './elements/elements.module.js';
import { RealtimeModule } from './realtime/realtime.module.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const clientDist = join(__dirname, '..', '..', 'client', 'dist');

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    ...(existsSync(clientDist)
      ? [ServeStaticModule.forRoot({ rootPath: clientDist, exclude: ['/api/{*splat}'] })]
      : []),
    PrismaModule,
    BoardsModule,
    ElementsModule,
    RealtimeModule,
  ],
})
export class AppModule {}