import { Test } from '@nestjs/testing';
import { BadRequestException, NotFoundException } from '@nestjs/common';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { PrismaService } from '../database/prisma.service.js';
import { TareasService } from './tareas.service.js';

describe('TareasService', () => {
  let service: TareasService;
  const tarea = { id: 1, usuarioId: 10, titulo: 'Estudiar', descripcion: 'Practicar' };
  const prisma = { tarea: { findMany: vi.fn(), findFirst: vi.fn(), create: vi.fn() } };
  beforeEach(async () => {
    vi.resetAllMocks();
    const module = await Test.createTestingModule({ providers: [TareasService, { provide: PrismaService, useValue: prisma }] }).compile();
    service = module.get(TareasService);
  });
  it('se construye', () => expect(service).toBeDefined());
  it('lista únicamente tareas del propietario', async () => {
    prisma.tarea.findMany.mockResolvedValue([tarea]);
    expect(await service.obtenerTodas(10)).toEqual([tarea]);
    expect(prisma.tarea.findMany).toHaveBeenCalledExactlyOnceWith({ where: { usuarioId: 10 }, include: { categoria: true }, orderBy: { id: 'asc' } });
  });
  it('consulta por ID y propietario', async () => {
    prisma.tarea.findFirst.mockResolvedValue(tarea);
    expect(await service.obtenerPorId(1, 10)).toEqual(tarea);
    expect(prisma.tarea.findFirst).toHaveBeenCalledExactlyOnceWith({ where: { id: 1, usuarioId: 10 }, include: { categoria: true } });
  });
  it('rechaza tarea inexistente o ajena', async () => {
    prisma.tarea.findFirst.mockResolvedValue(null);
    await expect(service.obtenerPorId(1, 20)).rejects.toBeInstanceOf(NotFoundException);
    expect(prisma.tarea.findFirst).toHaveBeenCalledWith({ where: { id: 1, usuarioId: 20 }, include: { categoria: true } });
  });
  it('asigna el propietario recibido por el servicio', async () => {
    const datos = { titulo: tarea.titulo, descripcion: tarea.descripcion };
    prisma.tarea.create.mockResolvedValue(tarea);
    expect(await service.crear(datos, 10)).toEqual(tarea);
    expect(prisma.tarea.create).toHaveBeenCalledExactlyOnceWith({ data: { ...datos, usuarioId: 10 }, include: { categoria: true } });
  });
  it('traduce P2003 a BadRequestException', async () => {
    prisma.tarea.create.mockRejectedValue({ code: 'P2003' });
    await expect(service.crear({ titulo: 'Tarea', descripcion: 'Prueba', categoriaId: 999 }, 10)).rejects.toBeInstanceOf(BadRequestException);
  });
});
