import { BadRequestException, Injectable, Logger, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../database/prisma.service.js';
import { CrearTareaDto } from './dto/crear-tarea.dto.js';
import { ReemplazarTareaDto } from './dto/reemplazar-tarea.dto.js';
import { ActualizarTareaDto } from './dto/actualizar-tarea.dto.js';

@Injectable()
export class TareasService {
  private readonly logger = new Logger(TareasService.name);

  constructor(private readonly prisma: PrismaService) {}

  async obtenerTodas(usuarioId: number) {
    this.logger.log(`Consulta de tareas del usuario ${usuarioId}`);
    return this.prisma.tarea.findMany({
      where: { usuarioId },
      include: { categoria: true },
      orderBy: { id: 'asc' },
    });
  }

  async obtenerPorId(id: number, usuarioId: number) {
    const tarea = await this.prisma.tarea.findFirst({
      where: { id, usuarioId },
      include: { categoria: true },
    });
    if (!tarea) throw new NotFoundException(`No existe una tarea con id ${id}.`);
    return tarea;
  }

  async crear(datos: CrearTareaDto, usuarioId: number) {
    try {
      const tarea = await this.prisma.tarea.create({
        data: {
          titulo: datos.titulo,
          descripcion: datos.descripcion,
          usuarioId,
          ...(datos.categoriaId !== undefined ? { categoriaId: datos.categoriaId } : {}),
        },
        include: { categoria: true },
      });
      this.logger.log(`Tarea ${tarea.id} creada por usuario ${usuarioId}`);
      return tarea;
    } catch (error: unknown) {
      this.manejarErrorDeRelacion(error);
      this.logger.error(`Error inesperado al crear tarea del usuario ${usuarioId}`);
      throw error;
    }
  }

  async reemplazar(id: number, datos: ReemplazarTareaDto, usuarioId: number) {
    const exists = await this.prisma.tarea.findFirst({ where: { id, usuarioId }, select: { id: true } });
    if (!exists) throw new NotFoundException(`No existe una tarea con id ${id}.`);
    try {
      return await this.prisma.tarea.update({
        where: { id },
        data: {
          titulo: datos.titulo,
          descripcion: datos.descripcion,
          completada: datos.completada,
          categoriaId: datos.categoriaId ?? null,
        },
        include: { categoria: true },
      });
    } catch (error: unknown) {
      this.manejarErrorDeRelacion(error);
      throw error;
    }
  }

  async actualizar(id: number, datos: ActualizarTareaDto, usuarioId: number) {
    const exists = await this.prisma.tarea.findFirst({ where: { id, usuarioId }, select: { id: true } });
    if (!exists) throw new NotFoundException(`No existe una tarea con id ${id}.`);
    try {
      return await this.prisma.tarea.update({
        where: { id },
        data: {
          ...(datos.titulo !== undefined ? { titulo: datos.titulo } : {}),
          ...(datos.descripcion !== undefined ? { descripcion: datos.descripcion } : {}),
          ...(datos.completada !== undefined ? { completada: datos.completada } : {}),
          ...(datos.categoriaId !== undefined ? { categoriaId: datos.categoriaId } : {}),
        },
        include: { categoria: true },
      });
    } catch (error: unknown) {
      this.manejarErrorDeRelacion(error);
      throw error;
    }
  }

  async eliminar(id: number, usuarioId: number) {
    const result = await this.prisma.tarea.deleteMany({ where: { id, usuarioId } });
    if (result.count === 0) throw new NotFoundException(`No existe una tarea con id ${id}.`);
    this.logger.warn(`Tarea ${id} eliminada por usuario ${usuarioId}`);
    return { mensaje: 'Tarea eliminada correctamente.' };
  }

  private manejarErrorDeRelacion(error: unknown): void {
    if (this.esErrorPrisma(error, 'P2003')) {
      throw new BadRequestException('La categoría indicada no existe. Verifica categoriaId.');
    }
  }

  private esErrorPrisma(error: unknown, codigo: string): boolean {
    return typeof error === 'object' && error !== null && 'code' in error && error.code === codigo;
  }
}
