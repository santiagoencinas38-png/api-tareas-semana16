# Semana 16 — ejecución y evidencias

Requisitos: Node 24.11+, Docker Compose, PostgreSQL 17. Desde api-tareas, en PowerShell:

```powershell
npm install
Copy-Item .env.example .env # solo si no existe .env
$env:JWT_SECRET = node -e "console.log(require('node:crypto').randomBytes(48).toString('hex'))"
docker compose up -d
docker compose ps
docker compose exec postgres createdb -U tw1_user tw1_tareas_test
$env:DATABASE_URL = 'postgresql://tw1_user:tw1_password@localhost:5432/tw1_tareas_test?schema=public'
npm run prisma:generate
npm run prisma:deploy
npm run db:seed
npm run test
npm run test:security
npm run test:e2e
npm run test:cov
npm run build
npm run lint
```
Si la base de pruebas ya existe, omitir createdb. No ejecutar migrate reset. No mostrar variables ni tokens en capturas. En Bash usar `export DATABASE_URL=...` y `export JWT_SECRET=$(node -e "console.log(require('node:crypto').randomBytes(48).toString('hex'))")`.

Para Postman, mantener la base de pruebas y ejecutar `npm run start:dev`. Usar la colección existente y base URL http://localhost:3000/api/v1. Registrar dos usuarios y una cuenta administrativa de prueba, iniciar sesión y asignar ADMIN únicamente en la base de pruebas mediante Prisma Studio (seleccionar el rol ADMIN existente). No conceder roles por registro público. Usar nombres únicos de categoría. Capturar solicitud, estado y cuerpo sin mostrar Authorization ni contraseñas.

| Solicitud | Estado esperado |
|---|---|
| GET /tareas sin token | 401 |
| GET /tareas con token inválido | 401 |
| GET /categorias como USUARIO | 200 |
| POST /categorias como USUARIO | 403 |
| POST /categorias como ADMIN | 201 |
| Repetir categoría como ADMIN | 409 |
| GET /tareas/999999 (ID inexistente) | 404 |
| POST /auth/registro con rolId adicional | 400 |

Crear tarea y listar con token válido; capturar terminal con contexto TareasService. Capturar también las salidas de test, test:security, test:e2e, test:cov y build. Incorporar al informe técnico los resultados reales, no los esperados. No subir .env.

Nota: el ZIP base incluye versiones exactas y no contiene dependencias instaladas ni cliente Prisma generado. El entorno de preparación no pudo resolver registry.npmjs.org (EAI_AGAIN), tiene Node 22 y no dispone de Docker/PostgreSQL. Las pruebas y compilación quedan pendientes de ejecución local.
