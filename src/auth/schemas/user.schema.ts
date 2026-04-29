import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

@Schema({ timestamps: true })
export class User extends Document {
  @Prop({ required: true, unique: true })
  username: string;

  @Prop({ unique: true, sparse: true }) // 'sparse' permite que los que no tienen email no choquen entre sí
  email?: string;

  @Prop({ required: true })
  password: string;

  @Prop({ default: 'viewer', enum: ['superadmin', 'admin', 'viewer'] })
  role: string;

  // Campos para la recuperación de cuenta 🛡️
  @Prop()
  resetPasswordToken?: string;

  @Prop()
  resetPasswordExpires?: Date;
}

export const UserSchema = SchemaFactory.createForClass(User);