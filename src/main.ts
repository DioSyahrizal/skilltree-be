import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  // Lets onModuleDestroy run on SIGINT/SIGTERM, closing the Prisma pool.
  app.enableShutdownHooks();
  app.setGlobalPrefix('api/v1');

  // Validated by ConfigModule (src/config/env.schema.ts).
  const port = app.get(ConfigService).get<number>('PORT') ?? 3000;
  await app.listen(port);
}
await bootstrap();
