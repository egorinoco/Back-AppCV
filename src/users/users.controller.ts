import { 
  Controller, 
  Get, 
  Post, 
  Body, 
  Patch, 
  Param, 
  UseGuards, 
  Delete, 
  Req, 
  ForbiddenException 
} from '@nestjs/common';
import { UsersService } from './users.service';
import { AuthGuard } from '../auth/auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';

@Controller('users')
// 💡 Al poner los Guards aquí arriba, protegemos TODAS las rutas de este controlador
@UseGuards(AuthGuard, RolesGuard)
export class UsersController {
  constructor(private readonly usersService: UsersService) { }

  @Post('register')
  @Roles('superadmin', 'admin') 
  async register(@Body() createUserDto: any, @Req() req) {
    const creatorRole = req.user.role;
    const targetRole = createUserDto.role;

    // Regla: Admin solo crea Viewers
    if (creatorRole === 'admin' && targetRole !== 'viewer') {
      throw new ForbiddenException(
        'Como Admin, solo tienes permiso para crear cuentas de tipo Visor (viewer).'
      );
    }
    return this.usersService.create(createUserDto);
  }

  @Get()
  @Roles('superadmin', 'admin') // Los viewers no deben listar a todos los usuarios
  findAll() {
    return this.usersService.findAll();
  }

  @Get(':id')
  @Roles('superadmin', 'admin')
  findOne(@Param('id') id: string) {
    return this.usersService.findOne(id);
  }

  @Patch(':id')
  @Roles('superadmin') // Solo tú como CEO deberías poder editar roles o claves de otros
  update(@Param('id') id: string, @Body() updateUserDto: any) {
    return this.usersService.update(id, updateUserDto);
  }

  @Delete(':id')
  @Roles('superadmin', 'admin')
  async remove(@Param('id') id: string, @Req() req) {
    const userRequest = req.user; // Datos del que quiere borrar
    
    // 🛡️ Lógica de seguridad:
    // Si es ADMIN, el servicio debe verificar que solo borre VIEWERS.
    return this.usersService.remove(id, userRequest);
  }
}