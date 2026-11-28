-- CreateTable
CREATE TABLE "Categoria" (
    "id" SERIAL NOT NULL,
    "nombre" VARCHAR(60) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Categoria_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Tarea" (
    "id" SERIAL NOT NULL,
    "titulo" VARCHAR(120) NOT NULL,
    "descripcion" VARCHAR(500) NOT NULL,
    "completada" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "categoriaId" INTEGER,

    CONSTRAINT "Tarea_pkey" PRIMARY KEY ("id")
);

-- CreateIndex: el nombre de categoría debe ser único.
CREATE UNIQUE INDEX "Categoria_nombre_key" ON "Categoria"("nombre");

-- CreateIndex: optimiza filtros por estado y orden por fecha.
CREATE INDEX "Tarea_completada_createdAt_idx" ON "Tarea"("completada", "createdAt");

-- CreateIndex: facilita consultas por categoría y joins de la relación.
CREATE INDEX "Tarea_categoriaId_idx" ON "Tarea"("categoriaId");

-- AddForeignKey: si se elimina una categoría, las tareas se conservan sin categoría.
ALTER TABLE "Tarea" ADD CONSTRAINT "Tarea_categoriaId_fkey"
FOREIGN KEY ("categoriaId") REFERENCES "Categoria"("id")
ON DELETE SET NULL ON UPDATE CASCADE;
