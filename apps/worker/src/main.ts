import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { Logger } from '@nestjs/common';

async function bootstrap() {
  const logger = new Logger('Worker');
  const app = await NestFactory.create(AppModule);
  await app.init();
  logger.log('Worker is listening for SQS messages...');
}
bootstrap();
