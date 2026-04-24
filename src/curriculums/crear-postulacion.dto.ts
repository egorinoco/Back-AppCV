import { IsEmail, IsNotEmpty, IsString, IsPhoneNumber, MaxLength, Matches } from 'class-validator';

export class CrearPostulacionDto {
    @IsString()
    @IsNotEmpty({ message: 'El nombre es obligatorio' })
    @MaxLength(100)
    @Matches(/^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]+$/, {
        message: 'El nombre solo puede contener letras y espacios'
    })
    name: string;

    @IsEmail({}, { message: 'El formato del correo no es válido' })
    @IsNotEmpty({ message: 'El correo es obligatorio' })
    email: string;

    @IsString()
    @IsNotEmpty({ message: 'El teléfono es obligatorio' })
    @IsPhoneNumber('VE', { message: 'El número de teléfono no es válido para Venezuela' })
    tel: string;

    @IsString()
    @IsNotEmpty({ message: 'El estado es obligatorio' })
    estado: string;

    @IsString()
    @IsNotEmpty({ message: 'El municipio es obligatorio' })
    municipio: string;

    @IsString()
    @IsNotEmpty({ message: 'La parroquia es obligatoria' })
    parroquia: string;

    @IsString()
    @IsNotEmpty({ message: 'El cargo es obligatorio' })
    cargo: string;
}