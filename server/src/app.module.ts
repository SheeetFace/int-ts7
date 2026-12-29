// import { Module } from '@nestjs/common';
// import { ServeStaticModule } from '@nestjs/serve-static';
// import { existsSync } from 'fs';
// import { dirname, join } from 'path';
// import { fileURLToPath } from 'url';
// import { AppController } from './app.controller.js';
// import { PrismaModule } from './prisma/prisma.module.js';
// import { AuthModule } from './auth/auth.module.js';
// import { UsersModule } from './users/users.module.js';

// const __filename = fileURLToPath(import.meta.url);
// const __dirname = dirname(__filename);
// const clientDist = join(__dirname, '..', '..', 'client', 'dist');

// @Module({
//   imports: [
//     ...(existsSync(clientDist)
//       ? [ServeStaticModule.forRoot({ rootPath: clientDist, exclude: ['/api/{*splat}'] })]
//       : []),
//     PrismaModule,
//     AuthModule,
//     UsersModule,
//   ],
//   controllers: [AppController],
// })
// export class AppModule {}

import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ServeStaticModule } from '@nestjs/serve-static';
import { existsSync } from 'fs';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';
import { PrismaModule } from './prisma/prisma.module.js';
import { BoardsModule } from './boards/server/src/boards/boards.module.js';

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
  ],
})
export class AppModule {}