import { Injectable, UnauthorizedException, OnModuleInit } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { User } from './schemas/user.schema';
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class AuthService implements OnModuleInit {
  constructor(
    @InjectModel(User.name) private userModel: Model<User>,
    private jwtService: JwtService 
  ) { }

  // SI NO EXISTE SUPERADMIN LO CREA
  async onModuleInit() {
    await this.userModel.db.asPromise();

    const adminUser = 'super_admin'; 

    const exists = await this.userModel.findOne({ username: adminUser });

    if (!exists) {
      console.log(`--- 🛡️ Creando cuenta maestra: ${adminUser} ---`);

      const root = new this.userModel({
        username: adminUser,
        password: 'oft2026', 
        role: 'superadmin' 
      });

      await root.save();
      console.log('✅ Superadmin creado con éxito.');
    } else {
      console.log('ℹ️ El Superadmin ya existe en la base de datos.');
    }
  }

  // VALIDAR USUARIO
  async validarUsuario(username: string, pass: string): Promise<any> {
    const user = await this.userModel.findOne({ username });
    if (user && user.password === pass) {
      const { password, ...result } = user.toObject();
      return result;
    }
    throw new UnauthorizedException('Usuario o contraseña incorrectos');
  }

  // GENERAR LA SESIÓN
  async login(user: any) {
    const payload = {
      username: user.username,
      sub: user._id,
      role: user.role
    };

    return {
      access_token: this.jwtService.sign(payload),
      user: {
        username: user.username,
        role: user.role
      }
    };
  }
}