# Informe de verificación del paquete docente

## Verificaciones realizadas en el entorno de generación

- Se revisó la estructura del ZIP original y se partió de la API de semanas 9–11.
- Se inspeccionaron las rutas, la configuración ESM, Prisma ORM 7, PostgreSQL y el prefijo `/api/v1` del proyecto base.
- Se comprobaron sintácticamente los archivos JSON del proyecto, incluida la colección Postman.
- Se comprobó que el ZIP generado se puede descomprimir sin errores (`unzip -t`).
- Se ejecutó una prueba aislada con Node.js 24 del algoritmo `scrypt` usado por `PasswordService`: la misma contraseña y sal generan el mismo resultado, y una contraseña distinta no coincide.
- Se revisó estáticamente el esquema Prisma, la migración de retrocompatibilidad y los filtros de propiedad en los métodos del servicio de tareas.

## Verificaciones que no pudieron ejecutarse

El entorno de generación no pudo acceder al registro de npm durante la instalación de dependencias y no dispone de Docker. Por ello no fue posible ejecutar en este entorno `npm install`, `npm run build`, Prisma contra PostgreSQL ni las pruebas HTTP integrales.

**No interpretar este paquete como una certificación de ejecución end-to-end.** Antes de distribuirlo al alumnado, el docente debe ejecutar en una máquina con Node.js 24.11+, npm y Docker Compose:

```bash
npm install
cp .env.example .env  # en PowerShell: Copy-Item .env.example .env
# Generar un JWT_SECRET aleatorio según README.md
docker compose up -d
npm run prisma:generate
npm run prisma:validate
npm run prisma:deploy
npm run db:seed
npm run build
npm run test:security
npm run start:dev
```

Luego completar la matriz `docs/MATRIZ_PRUEBAS.md`, especialmente los intentos de acceso cruzado entre dos usuarios. Si algún comando falla, corregirlo y regenerar el paquete antes de distribuirlo.
