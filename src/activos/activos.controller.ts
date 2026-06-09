import { Controller, Get, Post, Patch, Delete, Body, Param, Query, UseGuards } from '@nestjs/common';
import { ActivosService } from './activos.service';
import { AuthGuard } from '../auth/auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';

@Controller('activos')
@UseGuards(AuthGuard, RolesGuard)
export class ActivosController {
  constructor(private readonly service: ActivosService) {}

  // ── TIPOS ──
  @Post('tipos')
  @Roles('superadmin', 'admin')
  crearTipo(@Body() body: any) {
    return this.service.crearTipo(body);
  }

  @Get('tipos')
  @Roles('superadmin', 'admin', 'viewer')
  findAllTipos(@Query('departamento') departamento?: string) {
    return this.service.findAllTipos(departamento);
  }

  @Get('tipos/:id')
  @Roles('superadmin', 'admin', 'viewer')
  findOneTipo(@Param('id') id: string) {
    return this.service.findOneTipo(id);
  }

  @Patch('tipos/:id')
  @Roles('superadmin', 'admin')
  actualizarTipo(@Param('id') id: string, @Body() body: any) {
    return this.service.actualizarTipo(id, body);
  }

  @Delete('tipos/:id')
  @Roles('superadmin', 'admin')
  eliminarTipo(@Param('id') id: string) {
    return this.service.eliminarTipo(id);
  }

  // ── ACTIVOS ──
  @Post()
  @Roles('superadmin', 'admin')
  crear(@Body() body: any) {
    return this.service.crear(body);
  }

  @Get()
  @Roles('superadmin', 'admin', 'viewer')
  findAll(
    @Query('departamento') departamento?: string,
    @Query('tipoActivo') tipoActivo?: string,
    @Query('estado') estado?: string,
  ) {
    return this.service.findAll({ departamento, tipoActivo, estado });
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
  @Roles('superadmin', 'admin')
  eliminar(@Param('id') id: string) {
    return this.service.eliminar(id);
  }
}