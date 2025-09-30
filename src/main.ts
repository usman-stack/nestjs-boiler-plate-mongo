import { Logger, ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

import { AppModule } from './app.module';
import { HttpExceptionFilter } from './common/filters';
import type { EnvironmentVariables } from './common/config/env.validation';

async function bootstrap() {
  const logger = new Logger('Bootstrap');
  const app = await NestFactory.create(AppModule, {
    logger: ['error', 'warn', 'log'],
  });

  const configService = app.get(ConfigService<EnvironmentVariables>);

  app.useGlobalFilters(new HttpExceptionFilter());

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      disableErrorMessages: configService.get('NODE_ENV', { infer: true }) === 'production',
      transformOptions: {
        enableImplicitConversion: true,
      },
    }),
  );

  app.enableCors({
    origin: configService.get('FRONTEND_URL', { infer: true }),
    credentials: true,
  });

  if (configService.get('NODE_ENV', { infer: true }) !== 'production') {
    const config = new DocumentBuilder()
      .setTitle('LinkdOut API')
      .setDescription('Authentication system with role-based access control')
      .setVersion('1.0')
      .addTag('auth', 'Authentication endpoints')
      .addBearerAuth()
      .build();

    const document = SwaggerModule.createDocument(app, config);
    SwaggerModule.setup('api', app, document);
  }

  const port = configService.get('PORT', { infer: true }) || 3000;
  await app.listen(port);

  logger.log(`🚀 Application is running on: http://localhost:${port}`);
  if (configService.get('NODE_ENV', { infer: true }) !== 'production') {
    logger.log(`📚 API docs available at: http://localhost:${port}/api`);
  }
}
bootstrap().catch((error) => {
  console.error('Failed to start application:', error);
  process.exit(1);
});
