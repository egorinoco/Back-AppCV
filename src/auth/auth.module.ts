import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { User, UserSchema } from './schemas/user.schema';
import { JwtModule } from '@nestjs/jwt'; // <-- Añade esta línea

@Module({
  imports: [
    MongooseModule.forFeature([{ name: User.name, schema: UserSchema }]),
    // El JwtModule DEBE ir aquí adentro 📥
    JwtModule.register({
      secret: 'orinoco_secret_key_2024', 
      signOptions: { expiresIn: '15m' }, 
    }),
  ],
  controllers: [AuthController],
  providers: [AuthService],
  // También es buena práctica exportarlo si otros módulos lo usarán
  exports: [AuthService]
})
export class AuthModule {}