import { Controller, Get, Post, Patch, Delete, Body, Param, Query, UseGuards } from '@nestjs/common';
import { EmpleadosService } from './empleados.service';
import { AuthGuard } from '../auth/auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';

@Controller('empleados')
@UseGuards(AuthGuard, RolesGuard)
export class EmpleadosController {
  constructor(private readonly service: EmpleadosService) {}

  @Post()
  @Roles('superadmin', 'admin')
  crear(@Body() body: any) {
    return this.service.crear(body);
  }

  @Get()
  @Roles('superadmin', 'admin', 'viewer')
  findAll(@Query('departamento') departamento?: string) {
    return this.service.findAll(departamento);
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