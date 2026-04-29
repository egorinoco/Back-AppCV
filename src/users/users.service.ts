import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { User } from '../auth/schemas/user.schema';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';

@Injectable()
export class UsersService {
  constructor(@InjectModel(User.name) private userModel: Model<User>) { }

  // Crea el usuario incluyendo el email que viene en el DTO 📧
  async create(userData: CreateUserDto): Promise<User> {
    // Al pasar userData directamente, Mongoose mapeará username, email, password y role
    const newUser = new this.userModel(userData);
    return await newUser.save();
  }

  // Devuelve todos los usuarios
  async findAll(): Promise<User[]> {
    return await this.userModel.find().exec();
  }

  // Busca uno por ID
  async findOne(id: string): Promise<User | null> {
    const user = await this.userModel.findById(id).exec();
    if (!user) throw new NotFoundException('Usuario no encontrado');
    return user;
  }

  // Actualiza y devuelve el usuario nuevo (incluyendo cambios de email si se requieren)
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

    // REGLA DE NEGOCIO: Prevención de borrado accidental de Superadmins
    if (userToDelete.role === 'superadmin') {
      throw new ForbiddenException('No se puede eliminar a un Superadmin del sistema');
    }

    // Si el que intenta borrar es ADMIN, solo permitimos si el objetivo es VIEWER
    if (requester.role === 'admin' && userToDelete.role !== 'viewer') {
      throw new ForbiddenException('Un Admin solo puede eliminar usuarios de tipo Visor');
    }

    return await this.userModel.findByIdAndDelete(id);
  }
}