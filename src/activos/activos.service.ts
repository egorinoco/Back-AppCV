import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Activo } from './schemas/activo.schema';
import { TipoActivo } from './schemas/tipo-activo.schema';

@Injectable()
export class ActivosService {
  constructor(
    @InjectModel(Activo.name) private activoModel: Model<Activo>,
    @InjectModel(TipoActivo.name) private tipoActivoModel: Model<TipoActivo>,
  ) {}

  // ── TIPOS DE ACTIVO ──
  async crearTipo(datos: any) {
    return await new this.tipoActivoModel(datos).save();
  }

  async findAllTipos(departamentoId?: string) {
    const filtro: any = { activo: true };
    if (departamentoId) filtro.departamento = departamentoId;
    return await this.tipoActivoModel
      .find(filtro)
      .populate('departamento', 'nombre')
      .sort({ nombre: 1 });
  }

  async findOneTipo(id: string) {
    const tipo = await this.tipoActivoModel.findById(id).populate('departamento', 'nombre');
    if (!tipo) throw new NotFoundException('Tipo de activo no encontrado');
    return tipo;
  }

  async actualizarTipo(id: string, datos: any) {
    const updated = await this.tipoActivoModel
      .findByIdAndUpdate(id, datos, { new: true });
    if (!updated) throw new NotFoundException('Tipo de activo no encontrado');
    return updated;
  }

  async eliminarTipo(id: string) {
    const activosConTipo = await this.activoModel.countDocuments({ tipoActivo: id });
    if (activosConTipo > 0) {
      throw new ConflictException('No se puede eliminar: hay activos registrados con este tipo');
    }
    await this.tipoActivoModel.findByIdAndDelete(id);
    return { mensaje: 'Tipo de activo eliminado' };
  }

  // ── ACTIVOS ──
  async crear(datos: any) {
    const existe = await this.activoModel.findOne({ codigo: datos.codigo });
    if (existe) throw new ConflictException('Ya existe un activo con ese código');
    return await new this.activoModel(datos).save();
  }

  async findAll(filtros?: { departamento?: string; tipoActivo?: string; estado?: string }) {
    const query: any = {};
    if (filtros?.departamento) query.departamento = filtros.departamento;
    if (filtros?.tipoActivo) query.tipoActivo = filtros.tipoActivo;
    if (filtros?.estado) query.estado = filtros.estado;

    return await this.activoModel
      .find(query)
      .populate('departamento', 'nombre')
      .populate('tipoActivo', 'nombre camposExtra')
      .populate('asignadoA', 'nombre cedula cargo')
      .sort({ createdAt: -1 });
  }

  async findOne(id: string) {
    const activo = await this.activoModel.findById(id)
      .populate('departamento', 'nombre')
      .populate('tipoActivo', 'nombre camposExtra')
      .populate('asignadoA', 'nombre cedula cargo telefono');
    if (!activo) throw new NotFoundException('Activo no encontrado');
    return activo;
  }

  async actualizar(id: string, datos: any) {
    const updated = await this.activoModel
      .findByIdAndUpdate(id, datos, { new: true })
      .populate('departamento', 'nombre')
      .populate('tipoActivo', 'nombre camposExtra')
      .populate('asignadoA', 'nombre cedula cargo');
    if (!updated) throw new NotFoundException('Activo no encontrado');
    return updated;
  }

  async eliminar(id: string) {
    const deleted = await this.activoModel.findByIdAndDelete(id);
    if (!deleted) throw new NotFoundException('Activo no encontrado');
    return { mensaje: 'Activo eliminado' };
  }
}