import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { User } from '../auth/schemas/user.schema';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { BadRequestException } from '@nestjs/common';
import { validarPasswordSegura } from '../common/password.validator';
import * as bcrypt from 'bcrypt';
import * as fs from 'fs';
import * as path from 'path';

@Injectable()
export class UsersService {
  constructor(@InjectModel(User.name) private userModel: Model<User>) { }

  async create(userData: CreateUserDto): Promise<User> {
    const newUser = new this.userModel(userData);
    return await newUser.save();
  }

  async findAll(): Promise<User[]> {
    return await this.userModel.find().exec();
  }

  async findOne(id: string): Promise<User | null> {
    const user = await this.userModel.findById(id).exec();
    if (!user) throw new NotFoundException('Usuario no encontrado');
    return user;
  }

  async update(id: string, updateUserDto: UpdateUserDto): Promise<User | null> {
    const updatedUser = await this.userModel
      .findByIdAndUpdate(id, updateUserDto, { new: true })
      .exec();

    if (!updatedUser) throw new NotFoundException('Usuario no encontrado');
    return updatedUser;
  }

  async updatePhoto(id: string, photoPath: string) {
    const user = await this.userModel.findById(id).exec();

    if (!user) {
      throw new NotFoundException('Usuario no encontrado');
    }

    // Eliminar foto anterior
    if (user.photoPath) {
      const oldFilename = path.basename(user.photoPath);

      const oldPath = path.join(
        process.cwd(),
        'uploads',
        'fotoPerfilUsuario',
        oldFilename,
      );

      console.log('🔍 Foto anterior en BD:', user.photoPath);
      console.log('🔍 Buscando archivo en:', oldPath);

      try {
        if (fs.existsSync(oldPath)) {
          fs.unlinkSync(oldPath);
          console.log('✅ Foto anterior eliminada correctamente');
        } else {
          console.log('❌ Archivo no encontrado en:', oldPath);
        }
      } catch (error) {
        console.warn('⚠️ Error al eliminar:', error.message);
      }
    }

    const updated = await this.userModel
      .findByIdAndUpdate(id, { photoPath }, { new: true })
      .exec();

    if (!updated) {
      throw new NotFoundException('Usuario no encontrado');
    }

    return { photoPath: updated.photoPath };
  }

  async remove(id: string, requester: any) {
    const userToDelete = await this.userModel.findById(id);

    if (!userToDelete) throw new NotFoundException('Usuario no encontrado');

    // 1. Obtener IDs de forma segura para comparar
    const requesterId = requester._id?.toString() || requester.userId?.toString() || requester.id?.toString();
    const targetId = id.toString();

    // 2. NO PERMITIR BORRARSE A SÍ MISMO
    if (requesterId === targetId) {
      throw new ForbiddenException('No puedes eliminar tu propia cuenta');
    }

    // 3. REGLA PARA SUPERADMIN
    if (requester.role === 'superadmin') {
      // Si eres superadmin y no eres tú mismo, puedes borrar a quien sea
      return await this.userModel.findByIdAndDelete(id);
    }

    // 4.  REGLA PARA ADMIN
    if (requester.role === 'admin') {
      if (userToDelete.role !== 'viewer') {
        throw new ForbiddenException('Un Admin solo puede eliminar usuarios de tipo Visor');
      }
      return await this.userModel.findByIdAndDelete(id);
    }

    // 5. SEGURIDAD POR DEFECTO
    throw new ForbiddenException('No tienes permisos suficientes para realizar esta acción');
  }

  async changePassword(id: string, passwordActual: string, passwordNueva: string) {
    const user = await this.userModel.findById(id).exec();
    if (!user) throw new NotFoundException('Usuario no encontrado');

    const esValida = await bcrypt.compare(passwordActual, user.password);
    if (!esValida) throw new BadRequestException('La contraseña actual es incorrecta');

    const errorPassword = validarPasswordSegura(passwordNueva);
    if (errorPassword) throw new BadRequestException(errorPassword);

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(passwordNueva, salt);
    await this.userModel.findByIdAndUpdate(id, { password: hashedPassword }).exec();

    return { mensaje: 'Contraseña actualizada correctamente' };
  }
}