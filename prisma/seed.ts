// Carga roles, permisos y categorías iniciales. Puede ejecutarse varias veces.
import 'dotenv/config';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../src/generated/prisma/client.js';

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error('DATABASE_URL no está definida. Copia .env.example a .env.');
}

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString }),
});

async function main(): Promise<void> {
  const usuarioRole = await prisma.rol.upsert({
    where: { nombre: 'USUARIO' },
    update: { descripcion: 'Usuario estándar de la aplicación.' },
    create: {
      nombre: 'USUARIO',
      descripcion: 'Usuario estándar de la aplicación.',
    },
  });

  const adminRole = await prisma.rol.upsert({
    where: { nombre: 'ADMIN' },
    update: { descripcion: 'Administrador de la aplicación.' },
    create: {
      nombre: 'ADMIN',
      descripcion: 'Administrador de la aplicación.',
    },
  });

  const leerCategorias = await prisma.permiso.upsert({
    where: { codigo: 'categorias:leer' },
    update: { descripcion: 'Consultar categorías.' },
    create: {
      codigo: 'categorias:leer',
      descripcion: 'Consultar categorías.',
    },
  });

  const administrarCategorias = await prisma.permiso.upsert({
    where: { codigo: 'categorias:administrar' },
    update: { descripcion: 'Crear, modificar y eliminar categorías.' },
    create: {
      codigo: 'categorias:administrar',
      descripcion: 'Crear, modificar y eliminar categorías.',
    },
  });

  const rolePermissionPairs = [
    { rolId: usuarioRole.id, permisoId: leerCategorias.id },
    { rolId: adminRole.id, permisoId: leerCategorias.id },
    { rolId: adminRole.id, permisoId: administrarCategorias.id },
  ];

  for (const pair of rolePermissionPairs) {
    await prisma.rolPermiso.upsert({
      where: {
        rolId_permisoId: {
          rolId: pair.rolId,
          permisoId: pair.permisoId,
        },
      },
      update: {},
      create: pair,
    });
  }

  // Las cuentas preexistentes quedan con el rol estándar, nunca como ADMIN.
  await prisma.usuario.updateMany({
    where: { rolId: null },
    data: { rolId: usuarioRole.id },
  });

  const categoryNames = ['Estudio', 'Trabajo', 'Personal'];
  for (const nombre of categoryNames) {
    await prisma.categoria.upsert({
      where: { nombre },
      update: {},
      create: { nombre },
    });
  }

  console.log('Roles, permisos, asignaciones y categorías iniciales disponibles.');
}

try {
  await main();
} finally {
  await prisma.$disconnect();
}
