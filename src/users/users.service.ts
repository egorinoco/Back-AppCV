import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { User } from '../auth/schemas/user.schema';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';

@Injectable()
export class UsersService {
  constructor(@InjectModel(User.name) private userModel: Model<User>) { }

  // Crea el usuario en la base de datos
  async create(userData: CreateUserDto): Promise<User> {
    const newUser = new this.userModel(userData);
    return await newUser.save();
  }

  // Devuelve todos los usuarios
  async findAll(): Promise<User[]> {
    return await this.userModel.find().exec();
  }

  // Busca uno por ID (Acepta null para evitar el error de TypeScript)
  async findOne(id: string): Promise<User | null> {
    return await this.userModel.findById(id).exec();
  }

  // Actualiza y devuelve el usuario nuevo
  async update(id: string, updateUserDto: UpdateUserDto): Promise<User | null> {
    return await this.userModel.findByIdAndUpdate(id, updateUserDto, { new: true }).exec();
  }

  // Elimina el usuario
  async remove(id: string, requester: any) {
    const userToDelete = await this.userModel.findById(id);

    if (!userToDelete) throw new NotFoundException('Usuario no encontrado');

    // Si el que intenta borrar es ADMIN, solo permitimos si el objetivo es VIEWER
    if (requester.role === 'admin' && userToDelete.role !== 'viewer') {
      throw new ForbiddenException('Un Admin solo puede eliminar usuarios de tipo Visor');
    }

    return this.userModel.findByIdAndDelete(id);
  }
}