import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Departamento } from './schemas/departamento.schema';

@Injectable()
export class DepartamentosService {
  constructor(
    @InjectModel(Departamento.name) private departamentoModel: Model<Departamento>
  ) {}

  async crear(datos: { nombre: string; descripcion?: string }) {
    const existe = await this.departamentoModel.findOne({ 
      nombre: { $regex: new RegExp(`^${datos.nombre}$`, 'i') }
    });
    if (existe) throw new ConflictException('Ya existe un departamento con ese nombre');
    return await new this.departamentoModel(datos).save();
  }

  async findAll() {
    return await this.departamentoModel.find().sort({ nombre: 1 });
  }

  async findOne(id: string) {
    const dep = await this.departamentoModel.findById(id);
    if (!dep) throw new NotFoundException('Departamento no encontrado');
    return dep;
  }

  async actualizar(id: string, datos: Partial<{ nombre: string; descripcion: string }>) {
    const updated = await this.departamentoModel
      .findByIdAndUpdate(id, datos, { new: true });
    if (!updated) throw new NotFoundException('Departamento no encontrado');
    return updated;
  }

  async eliminar(id: string) {
    const deleted = await this.departamentoModel.findByIdAndDelete(id);
    if (!deleted) throw new NotFoundException('Departamento no encontrado');
    return { mensaje: 'Departamento eliminado' };
  }
}