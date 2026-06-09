import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Empleado } from './schemas/empleado.schema';

@Injectable()
export class EmpleadosService {
  constructor(@InjectModel(Empleado.name) private empleadoModel: Model<Empleado>) {}

  async crear(datos: any) {
    const existe = await this.empleadoModel.findOne({ cedula: datos.cedula });
    if (existe) throw new ConflictException('Ya existe un empleado con esa cédula');
    return await new this.empleadoModel(datos).save();
  }

  async findAll(departamentoId?: string) {
    const filtro: any = { activo: true };
    if (departamentoId) filtro.departamento = departamentoId;
    return await this.empleadoModel
      .find(filtro)
      .populate('departamento', 'nombre')
      .sort({ nombre: 1 });
  }

  async findOne(id: string) {
    const emp = await this.empleadoModel.findById(id).populate('departamento', 'nombre');
    if (!emp) throw new NotFoundException('Empleado no encontrado');
    return emp;
  }

  async actualizar(id: string, datos: any) {
    const updated = await this.empleadoModel
      .findByIdAndUpdate(id, datos, { new: true })
      .populate('departamento', 'nombre');
    if (!updated) throw new NotFoundException('Empleado no encontrado');
    return updated;
  }

  async eliminar(id: string) {
    const deleted = await this.empleadoModel.findByIdAndDelete(id);
    if (!deleted) throw new NotFoundException('Empleado no encontrado');
    return { mensaje: 'Empleado eliminado' };
  }
}