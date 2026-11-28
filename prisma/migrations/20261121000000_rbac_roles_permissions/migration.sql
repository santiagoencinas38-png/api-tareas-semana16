-- Agrega RBAC sin eliminar ni modificar las cuentas y tareas existentes.
CREATE TABLE "Rol" (
    "id" SERIAL NOT NULL,
    "nombre" VARCHAR(50) NOT NULL,
    "descripcion" VARCHAR(150),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Rol_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "Permiso" (
    "id" SERIAL NOT NULL,
    "codigo" VARCHAR(100) NOT NULL,
    "descripcion" VARCHAR(150),
    CONSTRAINT "Permiso_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "RolPermiso" (
    "rolId" INTEGER NOT NULL,
    "permisoId" INTEGER NOT NULL,
    CONSTRAINT "RolPermiso_pkey" PRIMARY KEY ("rolId", "permisoId")
);

ALTER TABLE "Usuario" ADD COLUMN "rolId" INTEGER;

CREATE UNIQUE INDEX "Rol_nombre_key" ON "Rol"("nombre");
CREATE UNIQUE INDEX "Permiso_codigo_key" ON "Permiso"("codigo");
CREATE INDEX "Usuario_rolId_idx" ON "Usuario"("rolId");
CREATE INDEX "RolPermiso_permisoId_idx" ON "RolPermiso"("permisoId");

ALTER TABLE "Usuario"
ADD CONSTRAINT "Usuario_rolId_fkey"
FOREIGN KEY ("rolId") REFERENCES "Rol"("id")
ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "RolPermiso"
ADD CONSTRAINT "RolPermiso_rolId_fkey"
FOREIGN KEY ("rolId") REFERENCES "Rol"("id")
ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "RolPermiso"
ADD CONSTRAINT "RolPermiso_permisoId_fkey"
FOREIGN KEY ("permisoId") REFERENCES "Permiso"("id")
ON DELETE CASCADE ON UPDATE CASCADE;
