import {
    Controller,
    Post,
    Body,
    UploadedFile,
    UseInterceptors,
    BadRequestException,
    Get,
    Delete,
    Param,
    UseGuards,
    ConflictException
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname } from 'path';
import { PostulacionesService } from './postulaciones.services';
import { CrearPostulacionDto } from './crear-postulacion.dto';
import { AuthGuard } from '../auth/auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';

@Controller('postulaciones')
export class PostulacionesController {
    constructor(private readonly postulacionesService: PostulacionesService) { }

    @Get()
    @UseGuards(AuthGuard, RolesGuard)
    @Roles('superadmin', 'admin', 'viewer')
    async findAll() {
        return this.postulacionesService.findAll();
    }

    @Delete(':id')
    @UseGuards(AuthGuard, RolesGuard)
    @Roles('superadmin', 'admin')
    async remove(@Param('id') id: string) {
        return this.postulacionesService.remove(id);
    }

    @Post()
    @UseInterceptors(FileInterceptor('cv', {
        storage: diskStorage({
            destination: './uploads',
            filename: (req, file, cb) => {
                const randomName = Date.now() + '-' + Math.round(Math.random() * 1e9);
                cb(null, `${randomName}${extname(file.originalname)}`);
            },
        }),
        limits: {
            fileSize: 5 * 1024 * 1024, // Límite de 5MB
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
            throw new BadRequestException('El archivo CV es obligatorio (PDF)');
        }

        try {
            const nuevaPostulacion = {
                ...body,
                cvPath: file.filename // Guardamos el nombre generado por Multer
            };

            const resultado = await this.postulacionesService.save(nuevaPostulacion);

            return {
                mensaje: '¡Postulación recibida en Orinoco Fueltech!',
                datos: resultado,
            };
        } catch (error) {
            // Manejo de error de correo duplicado en MongoDB (Código 11000)
            if (error.code === 11000 || error.name === 'MongoError') {
                throw new ConflictException('Ya existe una postulación activa con este correo electrónico.');
            }
            throw error;
        }
    }
}