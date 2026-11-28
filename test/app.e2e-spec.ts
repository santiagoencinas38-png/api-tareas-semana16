import 'dotenv/config';
import { randomUUID } from 'node:crypto';
import { ValidationPipe, VersioningType, type INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import type { App } from 'supertest/types';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { AppModule } from '../src/app.module.js';
import { PrismaService } from '../src/database/prisma.service.js';

describe('API de tareas (E2E)', () => {
  let app: INestApplication<App>;
  let prisma: PrismaService;
  const prefix = '/api/v1';
  const run = randomUUID();
  const emails = ['a', 'b', 'admin'].map((name) => `${name}-${run}@example.com`);
  const password = `Prueba-${randomUUID()}`;
  const users: { id: number; token: string }[] = [];
  const nombre = `E2E-${run}`;
  const datos = { titulo: 'Tarea propia', descripcion: 'Prueba E2E' };
  const http = () => request(app.getHttpServer());
  const auth = (index: number) => `Bearer ${users[index].token}`;
  beforeAll(async () => {
    if (!process.env.DATABASE_URL || new URL(process.env.DATABASE_URL).pathname !== '/tw1_tareas_test') {
      throw new Error('E2E requiere exclusivamente tw1_tareas_test');
    }
    const module = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = module.createNestApplication();
    app.setGlobalPrefix('api');
    app.enableVersioning({ type: VersioningType.URI, defaultVersion: '1' });
    app.useGlobalPipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }));
    await app.init();
    prisma = app.get(PrismaService);
    for (const email of emails) {
      const registro = await http().post(`${prefix}/auth/registro`).send({ email, password }).expect(201);
      const login = await http().post(`${prefix}/auth/login`).send({ email, password }).expect(200);
      users.push({ id: registro.body.usuario.id, token: login.body.access_token });
    }
    const rol = await prisma.rol.findUniqueOrThrow({ where: { nombre: 'ADMIN' } });
    await prisma.usuario.update({ where: { id: users[2].id }, data: { rolId: rol.id } });
  }, 30000);
  afterAll(async () => {
    try {
      if (prisma) {
        await prisma.usuario.deleteMany({ where: { email: { in: [...emails, `extra-${run}@example.com`] } } });
        await prisma.categoria.deleteMany({ where: { nombre } });
      }
    } finally { if (app) await app.close(); }
  }, 30000);
  it('ruta raíz', async () => { await http().get(prefix).expect(200).expect('Hello World!'); });
  it('sin token: 401', async () => { await http().get(`${prefix}/tareas`).expect(401); });
  it('token inválido: 401', async () => { await http().get(`${prefix}/tareas`).set('Authorization', 'Bearer invalido').expect(401); });
  it('usuario lee categorías: 200', async () => { await http().get(`${prefix}/categorias`).set('Authorization', auth(0)).expect(200); });
  it('usuario no crea categorías: 403', async () => { await http().post(`${prefix}/categorias`).set('Authorization', auth(0)).send({ nombre }).expect(403); });
  it('admin crea categoría: 201 y duplicado: 409', async () => {
    await http().post(`${prefix}/categorias`).set('Authorization', auth(2)).send({ nombre }).expect(201);
    await http().post(`${prefix}/categorias`).set('Authorization', auth(2)).send({ nombre }).expect(409);
  });
  it('registro con rolId: 400', async () => {
    await http().post(`${prefix}/auth/registro`).send({ email: `extra-${run}@example.com`, password, rolId: 1 }).expect(400);
  });
  async function crear(index: number) {
    const response = await http().post(`${prefix}/tareas`).set('Authorization', auth(index)).send(datos).expect(201);
    expect(response.body.usuarioId).toBe(users[index].id);
    return response.body.id as number;
  }
  it('cada usuario crea y lista exclusivamente sus tareas', async () => {
    const a = await crear(0); const b = await crear(1);
    for (const [index, own, other] of [[0, a, b], [1, b, a]]) {
      const response = await http().get(`${prefix}/tareas`).set('Authorization', auth(index)).expect(200);
      expect(response.body).toEqual(expect.arrayContaining([expect.objectContaining({ id: own })]));
      expect(response.body).not.toEqual(expect.arrayContaining([expect.objectContaining({ id: other })]));
      expect(response.body.every((t: { usuarioId: number }) => t.usuarioId === users[index].id)).toBe(true);
    }
  });
  it('consulta ajena: 404', async () => {
    const id = await crear(0);
    await http().get(`${prefix}/tareas/${id}`).set('Authorization', auth(1)).expect(404);
  });
  it('modificación y eliminación ajenas: 404, sin cambios', async () => {
    const id = await crear(0); const url = `${prefix}/tareas/${id}`;
    const original = await http().get(url).set('Authorization', auth(0)).expect(200);
    await http().patch(url).set('Authorization', auth(1)).send({ titulo: 'Ajena' }).expect(404);
    await http().put(url).set('Authorization', auth(1)).send({ ...datos, completada: true }).expect(404);
    await http().delete(url).set('Authorization', auth(1)).expect(404);
    const final = await http().get(url).set('Authorization', auth(0)).expect(200);
    expect(final.body).toEqual(original.body);
  });
});
