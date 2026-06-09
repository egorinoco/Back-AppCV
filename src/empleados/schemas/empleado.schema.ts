import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

@Schema({ timestamps: true })
export class Empleado extends Document {
  @Prop({ required: true, trim: true })
  nombre: string;

  @Prop({ required: true, unique: true, trim: true })
  cedula: string;

  @Prop({ trim: true })
  cargo?: string;

  @Prop({ trim: true })
  telefono?: string;

  @Prop({ trim: true })
  email?: string;

  @Prop({ type: Types.ObjectId, ref: 'Departamento', required: true })
  departamento: Types.ObjectId;

  @Prop({ default: true })
  activo: boolean;
}

export const EmpleadoSchema = SchemaFactory.createForClass(Empleado);