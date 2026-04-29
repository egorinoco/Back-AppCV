import { Injectable, UnauthorizedException, OnModuleInit } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { User } from './schemas/user.schema';
import { JwtService } from '@nestjs/jwt';
import * as crypto from 'crypto';
import { Resend } from 'resend';

@Injectable()
export class AuthService implements OnModuleInit {
  // Inicializamos Resend con tu API Key 🔑
  private resend = new Resend('re_6TPNQxqT_21EfawRrJW8ofCUheutLqeog');

  constructor(
    @InjectModel(User.name) private userModel: Model<User>,
    private jwtService: JwtService
  ) { }

  async onModuleInit() {
    await this.userModel.db.asPromise();

    // 1. REPARACIÓN DE USUARIOS EXISTENTES (MIGRACIÓN) 📧
    const usuariosSinEmail = await this.userModel.find({ email: { $exists: false } });
    if (usuariosSinEmail.length > 0) {
      console.log(`--- 📧 Migrando ${usuariosSinEmail.length} usuarios sin email ---`);
      for (const user of usuariosSinEmail) {
        user.email = `${user.username.toLowerCase()}@orinoco.com`;
        await user.save();
      }
      console.log('✅ Migración completada.');
    }

    // 2. CREACIÓN DEL SUPERADMIN 🛡️
    const adminUser = 'super_admin';
    const exists = await this.userModel.findOne({ username: adminUser });

    if (!exists) {
      console.log(`--- 🛡️ Creando cuenta maestra: ${adminUser} ---`);
      const root = new this.userModel({
        username: adminUser,
        email: 'admin@orinoco.com',
        password: 'oft2026',
        role: 'superadmin'
      });
      await root.save();
      console.log('✅ Superadmin creado con éxito.');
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

  async login(user: any) {
    const payload = { username: user.username, sub: user._id, role: user.role };
    return {
      access_token: this.jwtService.sign(payload),
      user: { username: user.username, role: user.role }
    };
  }

  // LÓGICA DE RECUPERACIÓN: PASO 1 (Generar Token y enviar mail) 🔑
  async generarTokenRecuperacion(username: string) {
    const token = crypto.randomBytes(20).toString('hex');
    const expiracion = new Date();
    expiracion.setHours(expiracion.getHours() + 1);

    const usuario = await this.userModel.findOneAndUpdate(
      { username },
      { $set: { resetPasswordToken: token, resetPasswordExpires: expiracion } },
      { returnDocument: 'after' } // Quita el warning de deprecación
    );

    if (!usuario) {
      throw new UnauthorizedException('El usuario no existe');
    }

    // Solución al error de TypeScript (Línea 85)
    if (!usuario.email) {
      throw new UnauthorizedException('El usuario no tiene un correo electrónico asociado');
    }

    await this.enviarEmailRecuperacion(usuario.email, token);

    return { message: 'Correo de recuperación enviado con éxito' };
  }

  // LÓGICA DE RECUPERACIÓN: PASO 2 (Cambio real de contraseña) 🔐
  async restablecerPassword(token: string, nuevaPassword: string) {
    console.log('--- Intentando restablecer password ---');
    console.log('Token recibido:', token);
    console.log('Password recibido:', nuevaPassword);

    if (!nuevaPassword) {
      throw new UnauthorizedException('La nueva contraseña no fue recibida correctamente');
    }

    const usuario = await this.userModel.findOne({
      resetPasswordToken: token,
      resetPasswordExpires: { $gt: new Date() },
    });

    if (!usuario) {
      throw new UnauthorizedException('El enlace de recuperación es inválido o ha expirado');
    }

    try {
      // Usamos findByIdAndUpdate para evitar problemas con validadores de Mongoose
      await this.userModel.findByIdAndUpdate(usuario._id, {
        $set: { password: nuevaPassword },
        $unset: { resetPasswordToken: 1, resetPasswordExpires: 1 }
      });

      console.log(`✅ Contraseña actualizada exitosamente en DB para: ${usuario.username}`);
      return { message: 'Contraseña actualizada con éxito' };
    } catch (error) {
      console.error('Error al actualizar en BD:', error);
      throw new Error('Error interno al guardar la contraseña');
    }
  }

  private async enviarEmailRecuperacion(email: string, token: string) {
    const url = `http://localhost:9000/#/recuperarClave?token=${token}`;

    return await this.resend.emails.send({
      from: 'Orinoco Fueltech <onboarding@resend.dev>',
      to: email,
      subject: 'Recuperación de Contraseña 🛡️',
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