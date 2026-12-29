var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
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
let AppModule = class AppModule {
};
AppModule = __decorate([
    Module({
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
], AppModule);
export { AppModule };
//# sourceMappingURL=app.module.js.map