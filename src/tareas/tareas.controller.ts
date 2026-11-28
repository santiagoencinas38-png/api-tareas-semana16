import { Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post, Put, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiCreatedResponse, ApiNotFoundResponse, ApiOkResponse, ApiOperation, ApiParam, ApiTags, ApiUnauthorizedResponse } from '@nestjs/swagger';
import { CurrentUser } from '../auth/current-user.decorator.js';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import type { UsuarioAutenticado } from '../auth/interfaces/usuario-autenticado.interface.js';
import { TareasService } from './tareas.service.js';
import { CrearTareaDto } from './dto/crear-tarea.dto.js';
import { ReemplazarTareaDto } from './dto/reemplazar-tarea.dto.js';
import { ActualizarTareaDto } from './dto/actualizar-tarea.dto.js';

@ApiTags('Tareas')
@ApiBearerAuth()
@ApiUnauthorizedResponse({ description: 'Falta un token válido o ha expirado.' })
@UseGuards(JwtAuthGuard)
@Controller('tareas')
export class TareasController {
  constructor(private readonly tareasService: TareasService) {}

  @Get()
  @ApiOperation({ summary: 'Listar únicamente las tareas del usuario autenticado' })
  @ApiOkResponse({ description: 'Lista de tareas propias.' })
  obtenerTodas(@CurrentUser() user: UsuarioAutenticado) {
    return this.tareasService.obtenerTodas(user.sub);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obtener una tarea propia por ID' })
  @ApiParam({ name: 'id', type: Number, example: 1 })
  @ApiOkResponse({ description: 'Tarea encontrada y propiedad del usuario.' })
  @ApiNotFoundResponse({ description: 'La tarea no existe o no pertenece al usuario.' })
  obtenerPorId(@Param('id', ParseIntPipe) id: number, @CurrentUser() user: UsuarioAutenticado) {
    return this.tareasService.obtenerPorId(id, user.sub);
  }

  @Post()
  @ApiOperation({ summary: 'Crear una tarea para el usuario autenticado' })
  @ApiCreatedResponse({ description: 'Tarea creada y asociada al usuario del token.' })
  crear(@Body() datos: CrearTareaDto, @CurrentUser() user: UsuarioAutenticado) {
    return this.tareasService.crear(datos, user.sub);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Reemplazar una tarea propia' })
  @ApiParam({ name: 'id', type: Number, example: 1 })
  @ApiOkResponse({ description: 'Tarea reemplazada.' })
  @ApiNotFoundResponse({ description: 'La tarea no existe o no pertenece al usuario.' })
  reemplazar(@Param('id', ParseIntPipe) id: number, @Body() datos: ReemplazarTareaDto, @CurrentUser() user: UsuarioAutenticado) {
    return this.tareasService.reemplazar(id, datos, user.sub);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Actualizar parcialmente una tarea propia' })
  @ApiParam({ name: 'id', type: Number, example: 1 })
  @ApiOkResponse({ description: 'Tarea actualizada parcialmente.' })
  @ApiNotFoundResponse({ description: 'La tarea no existe o no pertenece al usuario.' })
  actualizar(@Param('id', ParseIntPipe) id: number, @Body() datos: ActualizarTareaDto, @CurrentUser() user: UsuarioAutenticado) {
    return this.tareasService.actualizar(id, datos, user.sub);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Eliminar una tarea propia' })
  @ApiParam({ name: 'id', type: Number, example: 1 })
  @ApiOkResponse({ description: 'Tarea eliminada.' })
  @ApiNotFoundResponse({ description: 'La tarea no existe o no pertenece al usuario.' })
  eliminar(@Param('id', ParseIntPipe) id: number, @CurrentUser() user: UsuarioAutenticado) {
    return this.tareasService.eliminar(id, user.sub);
  }
}
