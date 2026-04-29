import { Controller, Post, Body, Res, HttpStatus } from '@nestjs/common';
import { AuthService } from './auth.service';
import { Public } from './decorators/public.decorator';

@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  @Post('login')
  async login(@Body() body, @Res() res) {
    // 1. Validamos las credenciales en la base de datos
    const user = await this.authService.validarUsuario(body.username, body.password);

    // 2. Si es válido, generamos el token firmado 🎫
    const loginResponse = await this.authService.login(user);

    // 3. Enviamos la respuesta completa al frontend 🚀
    return res.status(HttpStatus.OK).json(loginResponse);
  }

  // PASO 1: Solicitar recuperación (Envía el correo) 📧
  @Public()
  @Post('forgot-password')
  async forgotPassword(@Body('username') username: string, @Res() res) {
    const response = await this.authService.generarTokenRecuperacion(username);
    return res.status(HttpStatus.OK).json(response);
  }

  // PASO 2: Restablecer con el token (Cambia la clave) 🔐
  @Public()
  @Post('reset-password')
  async resetPassword(
    @Body('token') token: string,
    @Body('nuevaPassword') nuevaPassword: string,
    @Res() res
  ) {
    const response = await this.authService.restablecerPassword(token, nuevaPassword);
    return res.status(HttpStatus.OK).json(response);
  }
}