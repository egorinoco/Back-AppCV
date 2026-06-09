import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';
import * as bcrypt from 'bcrypt';

@Schema({ timestamps: true })
export class User extends Document {
  @Prop({ required: true, unique: true })
  username: string;

  @Prop({ required: true, unique: true, lowercase: true, trim: true })
  email?: string;

  @Prop({ required: true })
  password: string;

  @Prop({ default: 'viewer', enum: ['superadmin', 'admin', 'viewer'] })
  role: string;

  @Prop({ type: Types.ObjectId, ref: 'Departamento', default: null })
  departamento: Types.ObjectId;

  @Prop({ default: null })
  photoPath: string;

  @Prop()
  resetPasswordToken?: string;

  @Prop()
  resetPasswordExpires?: Date;
}

export const UserSchema = SchemaFactory.createForClass(User);

UserSchema.pre('save', async function () {
  const user = this as any;

  if (!user.isModified('password')) return;

  try {
    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(user.password, salt);
  } catch (error) {
    throw error;
  }
});