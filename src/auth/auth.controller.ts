import { Controller, Post, Body, Res, HttpStatus } from '@nestjs/common';
import { AuthService } from './auth.service';

@Controller('auth') 
export class AuthController {
  constructor(private authService: AuthService) {}

  @Post('login')
  async login(@Body() body, @Res() res) {
    console.log('hola')
    // 1. Validamos las credenciales en la base de datos
    const user = await this.authService.validarUsuario(body.username, body.password);

    // 2. Si es válido, generamos el token firmado 🎫
    const loginResponse = await this.authService.login(user);

    // 3. Enviamos la respuesta completa al frontend 🚀
    return res.status(HttpStatus.OK).json(loginResponse);
  }
}