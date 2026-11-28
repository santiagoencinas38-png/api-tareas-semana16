import {
  ConflictException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../database/prisma.service.js';
import { CrearCategoriaDto } from './dto/crear-categoria.dto.js';
import { ActualizarCategoriaDto } from './dto/actualizar-categoria.dto.js';

/** Gestiona categorías persistidas; las tareas las consumen como recurso relacionado. */
@Injectable()
export class CategoriasService {
  private readonly logger = new Logger(CategoriasService.name);

  constructor(private readonly prisma: PrismaService) {}

  listar() {
    this.logger.log('Consulta de categorías');
    return this.prisma.categoria.findMany({ orderBy: { nombre: 'asc' } });
  }

  async obtenerPorId(id: number) {
    const categoria = await this.prisma.categoria.findUnique({ where: { id } });
    if (!categoria) throw new NotFoundException(`No existe una categoría con id ${id}`);
    return categoria;
  }

  async crear(datos: CrearCategoriaDto) {
    try {
      const categoria = await this.prisma.categoria.create({ data: { nombre: datos.nombre } });
      this.logger.log(`Categoría ${categoria.id} creada`);
      return categoria;
    } catch (error: unknown) {
      if (this.esErrorPrisma(error, 'P2002')) {
        throw new ConflictException('Ya existe una categoría con ese nombre.');
      }
      this.logger.error('Error inesperado al crear categoría');
      throw error;
    }
  }

  async reemplazar(id: number, datos: CrearCategoriaDto) {
    try {
      return await this.prisma.categoria.update({
        where: { id },
        data: { nombre: datos.nombre },
      });
    } catch (error: unknown) {
      this.traducirError(error, id);
      throw error;
    }
  }

  async actualizar(id: number, datos: ActualizarCategoriaDto) {
    try {
      return await this.prisma.categoria.update({
        where: { id },
        data: { ...(datos.nombre !== undefined ? { nombre: datos.nombre } : {}) },
      });
    } catch (error: unknown) {
      this.traducirError(error, id);
      throw error;
    }
  }

  async eliminar(id: number) {
    try {
      return await this.prisma.categoria.delete({ where: { id } });
    } catch (error: unknown) {
      this.traducirError(error, id);
      throw error;
    }
  }

  private traducirError(error: unknown, id: number): void {
    if (this.esErrorPrisma(error, 'P2025')) {
      throw new NotFoundException(`No existe una categoría con id ${id}`);
    }
    if (this.esErrorPrisma(error, 'P2002')) {
      throw new ConflictException('Ya existe una categoría con ese nombre.');
    }
  }

  private esErrorPrisma(error: unknown, codigo: string): boolean {
    return typeof error === 'object' && error !== null && 'code' in error && error.code === codigo;
  }
}
