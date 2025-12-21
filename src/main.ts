/* istanbul ignore file */

import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.enableCors({
    origin: 'http://localhost:4200', // 👈 tu frontend
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE',
    credentials: true,
  });
  if (process.env.USE_DYNAMO_LOCAL === 'true') {
    const { startDynamo } = await import('./dynamo/start-dynamo');
    await startDynamo();
    const { initTables } = await import('./dynamo/init-tables');
    await initTables();
  }
  await app.listen(process.env.PORT ?? 3000);
}
bootstrap();
