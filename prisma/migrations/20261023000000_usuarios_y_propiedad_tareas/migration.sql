-- Crear usuarios antes de exigir propietario en las tareas existentes.
CREATE TABLE "Usuario" (
    "id" SERIAL NOT NULL,
    "email" VARCHAR(254) NOT NULL,
    "passwordHash" VARCHAR(255) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Usuario_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "Usuario_email_key" ON "Usuario"("email");

-- La cuenta heredada no puede autenticarse: el hash no tiene formato scrypt válido.
-- Sirve exclusivamente para conservar tareas de una base que ya tuviera datos.
INSERT INTO "Usuario" ("email", "passwordHash")
VALUES ('legacy-migration@invalid.local', '!DISABLED_LEGACY_ACCOUNT!');

ALTER TABLE "Tarea" ADD COLUMN "usuarioId" INTEGER;
UPDATE "Tarea" SET "usuarioId" = (SELECT "id" FROM "Usuario" WHERE "email" = 'legacy-migration@invalid.local');
ALTER TABLE "Tarea" ALTER COLUMN "usuarioId" SET NOT NULL;
CREATE INDEX "Tarea_usuarioId_id_idx" ON "Tarea"("usuarioId", "id");
ALTER TABLE "Tarea" ADD CONSTRAINT "Tarea_usuarioId_fkey"
FOREIGN KEY ("usuarioId") REFERENCES "Usuario"("id") ON DELETE CASCADE ON UPDATE CASCADE;
