import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

@Schema({ timestamps: true })
export class User extends Document {
  @Prop({ required: true, unique: true })
  username: string;

  @Prop({ required: true })
  password: string;

  @Prop({ default: 'viewer', enum: ['superadmin', 'admin', 'viewer'] })
  role: string;
}
export const UserSchema = SchemaFactory.createForClass(User);