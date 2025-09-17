/* eslint-disable prettier/prettier */
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  // Setting of Swigger
  const config = new DocumentBuilder()
    .setTitle('Dalili API')
    .setDescription('Catalog of restaurants')
    .setVersion('1.0')
    .addTag('restaurants')
    .addBearerAuth()
    .build();
    const document = SwaggerModule.createDocument(app,config,{
      extraModels:[]
    })
    SwaggerModule.setup('api',app,document)
  app.useGlobalPipes(new ValidationPipe());
  await app.listen(3000)
}
bootstrap();
