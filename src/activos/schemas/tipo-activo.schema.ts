import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

// Definición de un campo extra con su tipo
export class CampoExtra {
  @Prop({ required: true })
  nombre: string; // ej: "Fecha de activación"

  @Prop({ 
    required: true, 
    enum: ['texto', 'numero', 'fecha', 'select', 'booleano'] 
  })
  tipo: string;

  @Prop({ type: [String], default: [] })
  opciones: string[]; // solo para tipo 'select'

  @Prop({ default: false })
  requerido: boolean;
}

@Schema({ timestamps: true })
export class TipoActivo extends Document {
  @Prop({ required: true, trim: true })
  nombre: string; // ej: "Mouse", "Starlink", "Taladro"

  @Prop({ trim: true })
  descripcion?: string;

  @Prop({ type: Types.ObjectId, ref: 'Departamento', required: true })
  departamento: Types.ObjectId;

  @Prop({ type: [CampoExtra], default: [] })
  camposExtra: CampoExtra[];

  @Prop({ default: true })
  activo: boolean;
}

export const TipoActivoSchema = SchemaFactory.createForClass(TipoActivo);