import { Test } from '@nestjs/testing';
import { ConflictException, NotFoundException } from '@nestjs/common';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { PrismaService } from '../database/prisma.service.js';
import { CategoriasService } from './categorias.service.js';

describe('CategoriasService', () => {
  let service: CategoriasService;
  const categoria = { id: 1, nombre: 'Estudio' };
  const prisma = { categoria: { findMany: vi.fn(), findUnique: vi.fn(), create: vi.fn(), update: vi.fn(), delete: vi.fn() } };
  beforeEach(async () => {
    vi.resetAllMocks();
    const module = await Test.createTestingModule({ providers: [CategoriasService, { provide: PrismaService, useValue: prisma }] }).compile();
    service = module.get(CategoriasService);
  });
  it('lista por nombre ascendente', async () => {
    prisma.categoria.findMany.mockResolvedValue([categoria]);
    expect(await service.listar()).toEqual([categoria]);
    expect(prisma.categoria.findMany).toHaveBeenCalledExactlyOnceWith({ orderBy: { nombre: 'asc' } });
  });
  it('rechaza categoría inexistente', async () => {
    prisma.categoria.findUnique.mockResolvedValue(null);
    await expect(service.obtenerPorId(99)).rejects.toBeInstanceOf(NotFoundException);
  });
  it('traduce P2002 a conflicto', async () => {
    prisma.categoria.create.mockRejectedValue({ code: 'P2002' });
    await expect(service.crear({ nombre: 'Estudio' })).rejects.toBeInstanceOf(ConflictException);
  });
  it('devuelve una categoría existente', async () => {
    prisma.categoria.findUnique.mockResolvedValue(categoria);
    expect(await service.obtenerPorId(1)).toEqual(categoria);
    expect(prisma.categoria.findUnique).toHaveBeenCalledWith({ where: { id: 1 } });
  });
  it('traduce P2025 al actualizar', async () => {
    prisma.categoria.update.mockRejectedValue({ code: 'P2025' });
    await expect(service.actualizar(99, { nombre: 'Otra' })).rejects.toBeInstanceOf(NotFoundException);
  });
  it('propaga errores inesperados', async () => {
    const error = new Error('Fallo simulado');
    prisma.categoria.create.mockRejectedValue(error);
    await expect(service.crear({ nombre: 'Estudio' })).rejects.toBe(error);
  });
});
