import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { ActivosController } from './activos.controller';
import { ActivosService } from './activos.service';
import { Activo, ActivoSchema } from './schemas/activo.schema';
import { TipoActivo, TipoActivoSchema } from './schemas/tipo-activo.schema';
import { JwtModule } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Activo.name, schema: ActivoSchema },
      { name: TipoActivo.name, schema: TipoActivoSchema },
    ]),
    JwtModule.registerAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        secret: config.get<string>('JWT_SECRET'),
        signOptions: { expiresIn: config.get('JWT_EXPIRES_IN') || '24h' },
      }),
    }),
  ],
  controllers: [ActivosController],
  providers: [ActivosService],
  exports: [ActivosService, MongooseModule],
})
export class ActivosModule {}