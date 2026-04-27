import { 
  IsEmail, 
  IsNotEmpty, 
  IsOptional, 
  IsString, 
  IsPhoneNumber, 
  MaxLength, 
  Matches, 
  ValidateIf // 👈 ¡ESTA IMPORTACIÓN FALTABA!
} from 'class-validator';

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
    @IsNotEmpty({ message: 'La edad es obligatoria' })
    edad: string;

    @IsString()
    @IsNotEmpty({ message: 'El nivel de estudios es obligatorio' })
    nivel_estudios: string;

    // --- VALIDACIÓN CONDICIONAL DE TÍTULO ---
    @ValidateIf(o => o.nivel_estudios !== 'Sin estudios')
    @IsString()
    @IsNotEmpty({ message: 'Debe indicar su título o especialidad' })
    titulo_especifico: string;

    @ValidateIf(o => o.nivel_estudios === 'Sin estudios')
    @IsOptional()
    // No creamos otra variable, usamos la misma para que Mongoose la reciba
    titulo_especifico_NA?: string; 

    @IsString()
    @IsNotEmpty({ message: 'El estado es obligatorio' })
    estado: string;

    @IsString()
    @IsNotEmpty({ message: 'El municipio es obligatorio' })
    municipio: string;

    @IsString()
    @IsNotEmpty({ message: 'La parroquia es obligatoria' })
    parroquia: string;

    // --- VALIDACIÓN CONDICIONAL DE CIUDAD ---
    @ValidateIf(o => o.estado !== 'Distrito Capital')
    @IsString({ message: 'Seleccione una ciudad' })
    @IsNotEmpty({ message: 'La ciudad es obligatoria' })
    ciudad: string;

    @ValidateIf(o => o.estado === 'Distrito Capital')
    @IsOptional()
    ciudad_DC?: string;

    @IsString()
    @IsNotEmpty({ message: 'El cargo es obligatorio' })
    cargo: string;
}