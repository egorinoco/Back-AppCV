import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';
import * as mongoose from 'mongoose';

export class ValorCampoExtra {
  @Prop({ required: true })
  nombre: string;

  @Prop({ type: mongoose.Schema.Types.Mixed })
  valor: any;
}

@Schema({ timestamps: true })
export class Activo extends Document {
  @Prop({ required: true, unique: true, trim: true })
  codigo: string;

  @Prop({ required: true, trim: true })
  descripcion: string;

  @Prop({ trim: true })
  etiqueta?: string;

  @Prop({ trim: true })
  serial?: string;

  @Prop({ trim: true })
  modelo?: string;

  @Prop({ trim: true })
  marca?: string;

  @Prop({ trim: true })
  direccion?: string;

  @Prop({ type: Types.ObjectId, ref: 'TipoActivo', required: true })
  tipoActivo: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'Departamento', required: true })
  departamento: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'Empleado', default: null })
  asignadoA: Types.ObjectId;

  @Prop({ type: [ValorCampoExtra], default: [] })
  camposExtra: ValorCampoExtra[];

  @Prop({ 
    default: 'activo',
    enum: ['activo', 'inactivo', 'mantenimiento', 'dado_de_baja']
  })
  estado: string;

  @Prop()
  observaciones?: string;
}

export const ActivoSchema = SchemaFactory.createForClass(Activo);