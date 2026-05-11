import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const configService = app.get(ConfigService);

  app.useGlobalPipes(new ValidationPipe({
    whitelist: true,
    forbidNonWhitelisted: true,
    transform: true,
  }));

  const frontendUrl = configService.get<string>('FRONTEND_URL') || 'http://localhost:9000';
  const formUrl = configService.get<string>('FORM_URL') || 'http://localhost:5500';
  app.enableCors({
    origin: [frontendUrl,formUrl],
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE',
    credentials: true,
  });

  const port = process.env.PORT || configService.get<number>('PORT') || 3000;

  await app.listen(port, '0.0.0.0');
  
  console.log(`Servidor de Orinoco Fueltech corriendo en el puerto: ${port}`);
}
bootstrap();