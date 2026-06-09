import { IsString, IsEmail, IsIn, MinLength, Matches, IsOptional, IsMongoId } from 'class-validator';

export class CreateUserDto {
  @IsString()
  readonly username: string;

  @IsEmail({}, { message: 'El correo no es válido' })
  readonly email: string;

  @IsString()
  @MinLength(8, { message: 'La contraseña debe tener al menos 8 caracteres' })
  @Matches(/[A-Z]/, { message: 'Debe contener al menos una mayúscula' })
  @Matches(/[0-9]/, { message: 'Debe contener al menos un número' })
  @Matches(/[@$!%*?&.#]/, { message: 'Debe contener al menos un carácter especial (@$!%*?&.#)' })
  readonly password: string;

  @IsIn(['superadmin', 'admin', 'viewer'])
  readonly role: string;

  @IsOptional()
  @IsMongoId({ message: 'El departamento debe ser un ID válido' })
  readonly departamento?: string;
}