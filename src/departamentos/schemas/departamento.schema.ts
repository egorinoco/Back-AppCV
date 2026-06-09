import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

@Schema({ timestamps: true })
export class Departamento extends Document {
  @Prop({ required: true, unique: true, trim: true })
  nombre: string;

  @Prop({ trim: true })
  descripcion?: string;

  @Prop({ default: true })
  activo: boolean;
}

export const DepartamentoSchema = SchemaFactory.createForClass(Departamento);