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
  ForbiddenException,
  UploadedFile,
  UseInterceptors,
  BadRequestException
} from '@nestjs/common';
import { UsersService } from './users.service';
import { AuthGuard } from '../auth/auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname } from 'path';

@Controller('users')
@UseGuards(AuthGuard, RolesGuard)
export class UsersController {
  constructor(private readonly usersService: UsersService) { }

  // RUTAS ESTÁTICAS PRIMERO
  @Get('me')
  @UseGuards(AuthGuard)
  async getMe(@Req() req) {
    const userId = req.user.userId || req.user.sub || req.user._id;
    return this.usersService.findOne(userId);
  }

  @Post('upload-photo')
  @UseGuards(AuthGuard)
  @UseInterceptors(FileInterceptor('photo', {
    storage: diskStorage({
      destination: './uploads/fotoPerfilUsuario',
      filename: (req, file, cb) => {
        const randomName = Date.now() + '-' + Math.round(Math.random() * 1e9);
        cb(null, `photo-${randomName}${extname(file.originalname)}`);
      },
    }),
    limits: { fileSize: 2 * 1024 * 1024 },
    fileFilter: (req, file, cb) => {
      if (!['image/jpeg', 'image/png'].includes(file.mimetype)) {
        return cb(new BadRequestException('Solo JPG o PNG'), false);
      }
      cb(null, true);
    }
  }))
  async uploadPhoto(@UploadedFile() file: Express.Multer.File, @Req() req) {
    if (!file) throw new BadRequestException('Archivo requerido');
    const userId = req.user.userId || req.user.sub || req.user._id;
    return this.usersService.updatePhoto(userId, file.filename);
  }

  @Post('register')
  @Roles('superadmin', 'admin')
  async register(@Body() createUserDto: any, @Req() req) {
    const creatorRole = req.user.role;
    const targetRole = createUserDto.role;
    if (creatorRole === 'admin' && targetRole !== 'viewer') {
      throw new ForbiddenException(
        'Como Admin, solo tienes permiso para crear cuentas de tipo Visor (viewer).'
      );
    }
    return this.usersService.create(createUserDto);
  }

  @Patch('change-password')
  @UseGuards(AuthGuard)
  async changePassword(
    @Body() body: { actual: string; nueva: string; confirmar: string },
    @Req() req
  ) {
    if (body.nueva !== body.confirmar) {
      throw new BadRequestException('Las contraseñas nuevas no coinciden');
    }
    const userId = req.user.userId || req.user.sub || req.user._id;
    return this.usersService.changePassword(userId, body.actual, body.nueva);
  }

  @Get()
  @Roles('superadmin', 'admin')
  findAll() {
    return this.usersService.findAll();
  }

  // RUTAS DINÁMICAS AL FINAL
  @Get(':id')
  @Roles('superadmin', 'admin')
  findOne(@Param('id') id: string) {
    return this.usersService.findOne(id);
  }

  @Patch(':id')
  @Roles('superadmin')
  update(@Param('id') id: string, @Body() updateUserDto: any) {
    return this.usersService.update(id, updateUserDto);
  }

  @Delete(':id')
  @Roles('superadmin', 'admin')
  async remove(@Param('id') id: string, @Req() req) {
    return this.usersService.remove(id, req.user);
  }
}