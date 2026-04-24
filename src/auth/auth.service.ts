import { Injectable, UnauthorizedException, OnModuleInit } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { User } from './schemas/user.schema';
import { JwtService } from '@nestjs/jwt'; //

@Injectable()
export class AuthService implements OnModuleInit {
  constructor(
    @InjectModel(User.name) private userModel: Model<User>,
    private jwtService: JwtService //
  ) { }

  async onModuleInit() {
    const userExists = await this.userModel.findOne({ username: 'admin' });

    if (!userExists) {
      console.log('Creando usuario de prueba...');
      const newUser = new this.userModel({
        username: 'admin',
        password: '123'
      });
      await newUser.save();
      console.log('Usuario de prueba "admin" con clave "123" creado con éxito.');
    }
  }

  async validarUsuario(username: string, pass: string): Promise<any> {
    
    const user = await this.userModel.findOne({ username });

    if (user && user.password === pass) {
      const { password, ...result } = user.toObject();
      return result;
    }
    throw new UnauthorizedException('Usuario o contraseña incorrectos');
  }

  // 🚀 Este es el nuevo método para generar la sesión
  async login(user: any) {
    const payload = { username: user.username, sub: user._id }; //

    return {
      message: 'Login exitoso', //
      user: user, //
      access_token: this.jwtService.sign(payload), // Genera el token firmado
    };
  }
}