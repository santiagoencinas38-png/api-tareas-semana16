import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Put,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiCreatedResponse,
  ApiForbiddenResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { PermissionsGuard } from '../authorization/permissions.guard.js';
import { Permissions } from '../authorization/permissions.decorator.js';
import { CategoriasService } from './categorias.service.js';
import { CrearCategoriaDto } from './dto/crear-categoria.dto.js';
import { ActualizarCategoriaDto } from './dto/actualizar-categoria.dto.js';

@ApiTags('Categorías')
@ApiBearerAuth()
@ApiUnauthorizedResponse({
  description: 'Falta un token válido o ha expirado.',
})
@ApiForbiddenResponse({
  description: 'El usuario no tiene el permiso requerido.',
})
@UseGuards(JwtAuthGuard, PermissionsGuard)
@Controller('categorias')
export class CategoriasController {
  constructor(
    private readonly categoriasService: CategoriasService,
  ) {}

  @Get()
  @Permissions('categorias:leer')
  @ApiOperation({ summary: 'Listar categorías' })
  @ApiOkResponse({ description: 'Lista de categorías persistidas.' })
  listar() {
    return this.categoriasService.listar();
  }

  @Get(':id')
  @Permissions('categorias:leer')
  @ApiOperation({ summary: 'Obtener una categoría por ID' })
  @ApiParam({ name: 'id', type: Number, example: 1 })
  @ApiNotFoundResponse({ description: 'No existe la categoría.' })
  obtenerPorId(@Param('id', ParseIntPipe) id: number) {
    return this.categoriasService.obtenerPorId(id);
  }

  @Post()
  @Permissions('categorias:administrar')
  @ApiOperation({ summary: 'Crear una categoría' })
  @ApiCreatedResponse({ description: 'Categoría creada.' })
  crear(@Body() datos: CrearCategoriaDto) {
    return this.categoriasService.crear(datos);
  }

  @Put(':id')
  @Permissions('categorias:administrar')
  @ApiOperation({ summary: 'Reemplazar una categoría' })
  @ApiParam({ name: 'id', type: Number, example: 1 })
  reemplazar(
    @Param('id', ParseIntPipe) id: number,
    @Body() datos: CrearCategoriaDto,
  ) {
    return this.categoriasService.reemplazar(id, datos);
  }

  @Patch(':id')
  @Permissions('categorias:administrar')
  @ApiOperation({ summary: 'Actualizar parcialmente una categoría' })
  @ApiParam({ name: 'id', type: Number, example: 1 })
  actualizar(
    @Param('id', ParseIntPipe) id: number,
    @Body() datos: ActualizarCategoriaDto,
  ) {
    return this.categoriasService.actualizar(id, datos);
  }

  @Delete(':id')
  @Permissions('categorias:administrar')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Eliminar una categoría' })
  @ApiParam({ name: 'id', type: Number, example: 1 })
  @ApiNotFoundResponse({ description: 'No existe la categoría.' })
  eliminar(@Param('id', ParseIntPipe) id: number) {
    return this.categoriasService.eliminar(id);
  }
}
