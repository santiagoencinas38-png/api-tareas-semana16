# API de tareas multiusuario — Solución docente Semana 15

Solución de referencia del laboratorio de Tecnologías Web 1. Extiende el proyecto de la semana 14 con autorización RBAC configurable en PostgreSQL.

## Tecnologías y requisitos

- Node.js 24.11 o superior.
- npm.
- Docker Engine/Desktop con Docker Compose.
- PostgreSQL 17 (se inicia mediante `compose.yaml`).
- NestJS 12.
- Prisma ORM 7.
- Postman o Swagger UI.

## Instalación desde cero

1. Copiar `.env.example` a `.env`.
2. Reemplazar `JWT_SECRET` por una cadena aleatoria de al menos 32 caracteres. Se puede generar con:

   ```bash
   node -e "console.log(require('node:crypto').randomBytes(48).toString('base64url'))"
   ```

3. Instalar dependencias:

   ```bash
   npm install
   ```

4. Iniciar PostgreSQL:

   ```bash
   docker compose up -d
   docker compose ps
   ```

5. Generar Prisma Client:

   ```bash
   npm run prisma:generate
   ```

6. Aplicar todas las migraciones versionadas:

   ```bash
   npm run prisma:deploy
   ```

7. Cargar roles, permisos y categorías:

   ```bash
   npm run db:seed
   ```

8. Compilar:

   ```bash
   npm run build
   ```

9. Iniciar en modo desarrollo:

   ```bash
   npm run start:dev
   ```

API: `http://localhost:3000/api/v1`  
Swagger: `http://localhost:3000/api/docs`

> `prisma migrate deploy` aplica la migración RBAC sin borrar los datos existentes. No ejecutar `prisma migrate reset` en una base que contenga información que se quiera conservar.

## Modelo de autorización

Cada usuario tiene un rol y cada rol agrupa permisos. La relación entre `Rol` y `Permiso` se representa mediante `RolPermiso`.

| Rol | Permisos |
|---|---|
| `USUARIO` | `categorias:leer` |
| `ADMIN` | `categorias:leer`, `categorias:administrar` |

El registro público asigna siempre `USUARIO` desde el backend. El cliente no puede enviar `rolId`, `rol` ni permisos. El JWT conserva únicamente la identidad (`sub` y `email`); `PermissionsGuard` consulta los permisos actuales en la base de datos.

## Crear una cuenta administradora para pruebas

1. Registrar dos cuentas mediante `POST /api/v1/auth/registro`.
2. Una cuenta conservará el rol `USUARIO`.
3. Promover la otra cuenta manualmente para las pruebas, reemplazando el correo:

   ```sql
   UPDATE "Usuario"
   SET "rolId" = (
     SELECT id FROM "Rol" WHERE nombre = 'ADMIN'
   )
   WHERE email = 'admin@ejemplo.com';
   ```

4. Verificar los roles:

   ```sql
   SELECT u.id, u.email, r.nombre AS rol
   FROM "Usuario" u
   LEFT JOIN "Rol" r ON r.id = u."rolId"
   ORDER BY u.id;
   ```

La asignación manual es exclusivamente para preparar la demostración. No se expone un endpoint público para conceder privilegios administrativos.

## Política de acceso

Todas las rutas de categorías requieren JWT.

| Método y ruta | Permiso |
|---|---|
| `GET /api/v1/categorias` | `categorias:leer` |
| `GET /api/v1/categorias/:id` | `categorias:leer` |
| `POST /api/v1/categorias` | `categorias:administrar` |
| `PUT /api/v1/categorias/:id` | `categorias:administrar` |
| `PATCH /api/v1/categorias/:id` | `categorias:administrar` |
| `DELETE /api/v1/categorias/:id` | `categorias:administrar` |

Las rutas de tareas continúan protegidas por `JwtAuthGuard` y filtran cada operación por el identificador del usuario autenticado. RBAC no reemplaza el control de propiedad del recurso.

## Comportamiento esperado

- Sin token: `401 Unauthorized`.
- Token válido sin permiso requerido: `403 Forbidden`.
- Token válido con permiso: la operación continúa.
- Usuario sin rol asignado: `403 Forbidden`.
- Los cambios de permisos se reflejan en la siguiente petición protegida, porque el guard consulta PostgreSQL en cada solicitud.

## Scripts útiles

| Comando | Uso |
|---|---|
| `npm run build` | Compilar la aplicación |
| `npm run test` | Ejecutar pruebas unitarias |
| `npm run test:e2e` | Ejecutar pruebas e2e |
| `npm run lint` | Análisis estático |
| `npm run prisma:generate` | Generar Prisma Client |
| `npm run prisma:validate` | Validar el esquema |
| `npm run prisma:deploy` | Aplicar migraciones versionadas |
| `npm run prisma:dev -- --name nombre` | Crear migración en desarrollo |
| `npm run db:seed` | Cargar datos iniciales (repetible) |
| `npm run prisma:studio` | Abrir Prisma Studio |

## Seguridad y límites de esta solución docente

- Contraseñas protegidas mediante `scrypt`.
- Hashes nunca devueltos por endpoints públicos.
- JWT con expiración, issuer y audience validados.
- El rol de registro se determina en el servidor.
- La autorización se aplica en el backend, no en la interfaz.
- Los permisos se consultan desde la base de datos; no se confía en roles/permisos incluidos en el token.
- Las tareas siguen aisladas por propietario.
- No se incluye un CRUD de administración de roles y permisos.
- No se incluyen múltiples roles por usuario, caché de permisos ni auditoría de cambios.

Para producción se requerirían, entre otros controles, gestión administrativa segura, auditoría, pruebas de autorización más amplias, HTTPS, rotación de secretos y protección contra abuso.
