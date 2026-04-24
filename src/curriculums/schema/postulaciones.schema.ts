// src/curriculums/schemas/postulacion.schema.ts
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type PostulacionDocument = Postulacion & Document;

@Schema({ timestamps: true })
export class Postulacion {
    @Prop({ required: true })
    name: string;

    @Prop({ required: true })
    email: string;

    @Prop()
    tel: string;

    @Prop()
    estado: string;

    @Prop()
    municipio: string;

    @Prop()
    parroquia: string;

    @Prop()
    cargo: string;

    @Prop()
    cvPath: string; // Ruta del archivo PDF
}

export const PostulacionSchema = SchemaFactory.createForClass(Postulacion);