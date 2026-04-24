import {
    Controller,
    Post,
    Body,
    UploadedFile,
    UseInterceptors,
    BadRequestException,
    Get,
    UseGuards
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname } from 'path';
import { PostulacionesService } from './postulaciones.services';
import { CrearPostulacionDto } from './crear-postulacion.dto';
import { AuthGuard } from '../auth/auth.guard';

@Controller('postulaciones')
export class PostulacionesController {
    constructor(private readonly postulacionesService: PostulacionesService) { }

    /**
     * OBTENER POSTULACIONES
     * Protegido por AuthGuard. Si el token en Quasar falla, 
     * este método devolverá 401 y el interceptor te sacará al login.
     */
    @UseGuards(AuthGuard)
    @Get()
    async obtenerTodas() {
        return await this.postulacionesService.findAll();
    }

    /**
     * CREAR POSTULACIÓN (Pública)
     * Generalmente este es público porque los candidatos no están logueados
     */
    @Post()
    @UseInterceptors(FileInterceptor('cv', {
        storage: diskStorage({
            destination: './uploads',
            filename: (req, file, cb) => {
                const name = Date.now() + '-' + Math.round(Math.random() * 1e9);
                cb(null, `${name}${extname(file.originalname)}`);
            },
        }),
        limits: {
            fileSize: 5 * 1024 * 1024,
        },
        fileFilter: (req, file, cb) => {
            if (file.mimetype !== 'application/pdf') {
                return cb(new BadRequestException('Solo se permiten archivos PDF'), false);
            }
            cb(null, true);
        }
    }))
    async crearPostulacion(@Body() body: CrearPostulacionDto, @UploadedFile() file: Express.Multer.File) {
        if (!file) {
            throw new BadRequestException('El archivo CV es obligatorio o el formato es incorrecto');
        }

        const nuevaPostulacion = {
            ...body,
            cvPath: file.filename
        };

        const resultado = await this.postulacionesService.save(nuevaPostulacion);

        return {
            mensaje: '¡Postulación recibida en Orinoco Fueltech!',
            datos: resultado,
        };
    }
}