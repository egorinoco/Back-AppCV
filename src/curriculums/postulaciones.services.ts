import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Postulacion, PostulacionDocument } from './schema/postulaciones.schema';
import * as fs from 'fs';
import * as path from 'path'; 

@Injectable()
export class PostulacionesService {
  constructor(
    @InjectModel(Postulacion.name) private postulacionModel: Model<PostulacionDocument>,
  ) {}

  async save(datos: any) {
    // 1. Verificar si ya existe una postulación con el mismo correo
    const existe = await this.postulacionModel.findOne({ email: datos.email });

    if (existe) {
      throw new ConflictException(`El correo ${datos.email} ya tiene una postulación activa.`);
    }

    const nueva = new this.postulacionModel({
      ...datos,
    });
    return await nueva.save();
  }

  async findAll() {
    return await this.postulacionModel.find().sort({ createdAt: -1 });
  }

async remove(id: string) {
  const postulacion = await this.postulacionModel.findById(id);
  
  if (!postulacion) {
    throw new NotFoundException(`La postulación con ID ${id} no existe`);
  }

  if (postulacion.cvPath) {
    // CORRECCIÓN: Forzamos que busque dentro de 'uploads'
    // Usamos path.join para que sea compatible con Windows
    const filePath = path.join(process.cwd(), 'uploads', postulacion.cvPath);
    
    console.log('Intentando borrar archivo en:', filePath); 

    try {
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
        console.log('✅ ¡ÉXITO! Archivo PDF eliminado de la carpeta uploads');
      } else {
        console.log('❌ ERROR: El archivo no existe en:', filePath);
      }
    } catch (error) {
      console.error('❌ Error de sistema al borrar:', error.message);
    }
  }

  await this.postulacionModel.findByIdAndDelete(id);
  return { mensaje: 'Postulación y PDF eliminados', id };
}
}