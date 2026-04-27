import { Injectable, NotFoundException, ConflictException } from '@nestjs/common'; //
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Postulacion, PostulacionDocument } from './schema/postulaciones.schema';

@Injectable()
export class PostulacionesService {
  constructor(
    @InjectModel(Postulacion.name) private postulacionModel: Model<PostulacionDocument>,
  ) {}

  async save(datos: any) {
    // 1. Verificar si ya existe una postulación con el mismo correo
    // Esto evita duplicados antes de intentar guardar el archivo
    const existe = await this.postulacionModel.findOne({ email: datos.email });

    if (existe) {
      // Lanzamos un 409 Conflict para que el frontend sepa que ya existe
      throw new ConflictException(`El correo ${datos.email} ya tiene una postulación activa.`);
    }

    const nueva = new this.postulacionModel({
      ...datos,
    });
    return await nueva.save();
  }

  async findAll() {
    // Se mantiene el orden descendente para el Dashboard
    return await this.postulacionModel.find().sort({ createdAt: -1 });
  }

  async remove(id: string) {
    const eliminado = await this.postulacionModel.findByIdAndDelete(id);
    
    if (!eliminado) {
      throw new NotFoundException(`La postulación con ID ${id} no existe`);
    }
    
    return { mensaje: 'Postulación eliminada correctamente', id };
  }
}