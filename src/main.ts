import 'dotenv/config';
import { ValidationPipe, VersioningType } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module.js';

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create(AppModule);
  const configService = app.get(ConfigService);
  const port = Number(configService.get<string>('PORT', '3000'));

  app.setGlobalPrefix('api');
  app.enableVersioning({
    type: VersioningType.URI,
    defaultVersion: '1',
  });

  // Los DTO y class-validator comprueban los datos entrantes antes del controlador.
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  // Swagger genera una descripción OpenAPI a partir de los controladores y DTO.
  const swaggerConfig = new DocumentBuilder()
    .setTitle('API de tareas')
    .setDescription('API educativa para practicar CRUD, validación y persistencia.')
    .setVersion('1.0')
    .addBearerAuth()
    .build();
  const document = SwaggerModule.createDocument(app, swaggerConfig);
  SwaggerModule.setup('docs', app, document, { useGlobalPrefix: true });

  await app.listen(port);
  console.log(`API disponible en http://localhost:${port}/api/v1`);
  console.log(`Documentación disponible en http://localhost:${port}/api/docs`);
}

await bootstrap();
