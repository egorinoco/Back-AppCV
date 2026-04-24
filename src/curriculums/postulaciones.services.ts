import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Postulacion, PostulacionDocument } from './schema/postulaciones.schema';

@Injectable()
export class PostulacionesService {
  constructor(
    @InjectModel(Postulacion.name) private postulacionModel: Model<PostulacionDocument>,
  ) {}

  async save(datos: any) {
    const nueva = new this.postulacionModel({
      ...datos,
    });
    return await nueva.save();
  }
  async findAll() {
    return await this.postulacionModel.find();
  }
}
