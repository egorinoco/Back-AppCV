import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { PostulacionesController } from './postulaciones.controller';
import { PostulacionesService } from './postulaciones.services';
import { Postulacion, PostulacionSchema } from './schema/postulaciones.schema';
import { JwtModule } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Postulacion.name, schema: PostulacionSchema }]),
    
    JwtModule.registerAsync({
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        secret: configService.get<string>('JWT_SECRET') as string,
        signOptions: { 
          expiresIn: (configService.get<string>('JWT_EXPIRES_IN') || '24h') as any 
        },
      }),
    }),
  ],
  controllers: [PostulacionesController],
  providers: [PostulacionesService],
})
export class PostulacionesModule {}