// src/curriculums/postulaciones.module.ts
import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { PostulacionesController } from './postulaciones.controller';
import { PostulacionesService } from './postulaciones.services';
import { Postulacion, PostulacionSchema } from './schema/postulaciones.schema';
import { JwtModule } from '@nestjs/jwt';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Postulacion.name, schema: PostulacionSchema }]),
    JwtModule.register({
      secret: 'orinoco_secret_key_2024', // La misma que usas en AuthModule
      signOptions: { expiresIn: '15m' },
    }),
  ],
  controllers: [PostulacionesController],
  providers: [PostulacionesService],
})
export class PostulacionesModule {}