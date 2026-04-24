import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { MongooseModule } from '@nestjs/mongoose'; 
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { PostulacionesModule } from './curriculums/postulaciones.module';
import { ServeStaticModule } from '@nestjs/serve-static'; 
import { join } from 'path';

@Module({
  imports: [
    MongooseModule.forRoot('mongodb://127.0.0.1:27017/tu_base_de_datos'),
    AuthModule,
    UsersModule,
    PostulacionesModule,
    ServeStaticModule.forRoot({
      rootPath: join(__dirname, '..', 'uploads'),
    }),
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
