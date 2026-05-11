import { Injectable, UnauthorizedException, OnModuleInit } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { User } from './schemas/user.schema';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { validarPasswordSegura } from '../common/password.validator';
import * as crypto from 'crypto';
import { Resend } from 'resend';
import * as bcrypt from 'bcrypt';

@Injectable()
export class AuthService implements OnModuleInit {
  private resend: Resend;

  constructor(
    @InjectModel(User.name) private userModel: Model<User>,
    private jwtService: JwtService,
    private configService: ConfigService
  ) {
    // Extraemos la API Key del entorno
    const apiKey = this.configService.get<string>('RESEND_API_KEY');
    this.resend = new Resend(apiKey);
  }

  async onModuleInit() {
    await this.userModel.db.asPromise();

    const adminUser = 'super_admin';
    const exists = await this.userModel.findOne({ username: adminUser });

    if (!exists) {
      console.log(`--- Creando cuenta maestra: ${adminUser} ---`);
      const root = new this.userModel({
        username: adminUser,
        email: 'admin@orinoco.com',
        password: 'oft2026', // Se encriptará automáticamente por el hook pre-save
        role: 'superadmin'
      });
      await root.save();
      console.log('Superadmin creado con éxito.');
    }
  }

  async validarUsuario(username: string, pass: string): Promise<any> {
    const user = await this.userModel.findOne({ username });
    if (user) {
      // Comparación segura con el hash de la DB
      const isMatch = await bcrypt.compare(pass, user.password);
      if (isMatch) {
        const { password, ...result } = user.toObject();
        return result;
      }
    }
    throw new UnauthorizedException('Usuario o contraseña incorrectos');
  }

  async login(user: any) {
    const payload = { username: user.username, sub: user._id, role: user.role };
    return {
      access_token: this.jwtService.sign(payload),
      user: { username: user.username, role: user.role }
    };
  }

  async generarTokenRecuperacion(username: string) {
    const token = crypto.randomBytes(20).toString('hex');
    const expiracion = new Date();
    expiracion.setHours(expiracion.getHours() + 1);

    const usuario = await this.userModel.findOneAndUpdate(
      { username },
      { $set: { resetPasswordToken: token, resetPasswordExpires: expiracion } },
      { returnDocument: 'after' }
    );

    if (!usuario) {
      throw new UnauthorizedException('El usuario no existe');
    }

    if (!usuario.email) {
      throw new UnauthorizedException('El usuario no tiene un correo electrónico asociado');
    }

    await this.enviarEmailRecuperacion(usuario.email, token);

    return { message: 'Correo de recuperación enviado con éxito' };
  }

  async restablecerPassword(token: string, nuevaPassword: string) {
    // Validar seguridad antes de buscar el token
    const errorPassword = validarPasswordSegura(nuevaPassword);
    if (errorPassword) {
      throw new UnauthorizedException(errorPassword);
    }

    const usuario = await this.userModel.findOne({
      resetPasswordToken: token,
      resetPasswordExpires: { $gt: new Date() },
    });

    if (!usuario) {
      throw new UnauthorizedException('El enlace de recuperación es inválido o ha expirado');
    }

    try {
      usuario.password = nuevaPassword;
      usuario.resetPasswordToken = undefined;
      usuario.resetPasswordExpires = undefined;
      await usuario.save();
      return { message: 'Contraseña actualizada con éxito' };
    } catch (error) {
      throw new Error('Error interno al guardar la contraseña');
    }
  }

  private async enviarEmailRecuperacion(email: string, token: string) {
    // Extraemos la URL base del frontend del .env
    const frontendUrl = this.configService.get<string>('FRONTEND_URL') || 'http://localhost:9000';
    const url = `${frontendUrl}/#/recuperarClave?token=${token}`;

    return await this.resend.emails.send({
      from: 'Orinoco Fueltech <onboarding@resend.dev>',
      to: email,
      subject: 'Recuperación de Contraseña',
      html: `
        <div style="font-family: sans-serif; max-width: 600px; margin: auto; border: 1px solid #eee; padding: 20px;">
          <h1 style="color: #DAA520;">Orinoco Fueltech</h1>
          <p>Has solicitado restablecer tu contraseña.</p>
          <p>Haz clic en el botón de abajo para elegir una nueva:</p>
          <a href="${url}" style="background-color: #DAA520; color: white; padding: 12px 25px; text-decoration: none; border-radius: 5px; display: inline-block; font-weight: bold;">
            Restablecer Contraseña
          </a>
          <p style="margin-top: 20px; font-size: 0.8em; color: #666;">Este enlace expirará en 1 hora. Si no solicitaste este cambio, ignora este correo.</p>
        </div>
      `,
    });
  }
}