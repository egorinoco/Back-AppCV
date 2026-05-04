import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { User } from '../auth/schemas/user.schema';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';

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

  // Elimina el usuario con validación de jerarquía 🛡️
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
}