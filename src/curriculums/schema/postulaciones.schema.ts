// src/curriculums/schemas/postulacion.schema.ts
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type PostulacionDocument = Postulacion & Document;

@Schema({ timestamps: true })
export class Postulacion {
    @Prop({ required: true })
    name: string;

    @Prop({ required: true, unique: true }) // Añadí unique para evitar duplicados por correo
    email: string;

    @Prop({ required: true })
    tel: string;

    @Prop({ required: true })
    edad: string;

    @Prop({ required: true })
    nivel_estudios: string;

    // Quitamos 'required: true' para que acepte "N/A" o vacíos desde el DTO
    @Prop({ required: false, default: 'N/A' })
    titulo_especifico: string;

    @Prop({ required: true })
    estado: string;

    @Prop({ required: true })
    municipio: string;

    @Prop({ required: true })
    parroquia: string;

    // Cambiamos a required: false para que no explote si el DTO no lo manda (en Distrito Capital)
    @Prop({ required: false })
    ciudad: string;

    @Prop({ required: true })
    cargo: string;

    @Prop({ required: true })
    cvPath: string; // Ruta del archivo PDF
}

export const PostulacionSchema = SchemaFactory.createForClass(Postulacion);