import { Controller, Get, Post, Patch, Delete, Body, Param, UseGuards } from '@nestjs/common';
import { DepartamentosService } from './departamentos.service';
import { AuthGuard } from '../auth/auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';

@Controller('departamentos')
@UseGuards(AuthGuard, RolesGuard)
export class DepartamentosController {
  constructor(private readonly service: DepartamentosService) {}

  @Post()
  @Roles('superadmin', 'admin')
  crear(@Body() body: { nombre: string; descripcion?: string }) {
    return this.service.crear(body);
  }

  @Get()
  @Roles('superadmin', 'admin', 'viewer')
  findAll() {
    return this.service.findAll();
  }

  @Get(':id')
  @Roles('superadmin', 'admin', 'viewer')
  findOne(@Param('id') id: string) {
    return this.service.findOne(id);
  }

  @Patch(':id')
  @Roles('superadmin', 'admin')
  actualizar(@Param('id') id: string, @Body() body: any) {
    return this.service.actualizar(id, body);
  }

  @Delete(':id')
  @Roles('superadmin')
  eliminar(@Param('id') id: string) {
    return this.service.eliminar(id);
  }
}