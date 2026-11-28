import { PartialType } from '@nestjs/mapped-types';
import { ReemplazarTareaDto } from './reemplazar-tarea.dto.js';

/** PATCH hereda las reglas del DTO de reemplazo y hace opcionales sus propiedades. */
export class ActualizarTareaDto extends PartialType(ReemplazarTareaDto) {}
