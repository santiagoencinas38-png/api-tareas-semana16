import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsBoolean, IsInt, IsNotEmpty, IsOptional, IsString, MaxLength, Min } from 'class-validator';

/** PUT requiere los campos principales editables; categoriaId puede omitirse para quitar categoría. */
export class ReemplazarTareaDto {
  @ApiProperty({ example: 'Preparar presentación corregida', maxLength: 120 })
  @IsString()
  @IsNotEmpty()
  @MaxLength(120)
  titulo!: string;

  @ApiProperty({ example: 'Actualizar ejemplos y revisar diapositivas', maxLength: 500 })
  @IsString()
  @IsNotEmpty()
  @MaxLength(500)
  descripcion!: string;

  @ApiProperty({ example: false })
  @IsBoolean()
  completada!: boolean;

  @ApiPropertyOptional({ example: 1, description: 'ID de categoría existente; omitir elimina la asociación.' })
  @IsOptional()
  @IsInt()
  @Min(1)
  categoriaId?: number | null;
}
