import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsInt, IsNotEmpty, IsOptional, IsString, MaxLength, Min } from 'class-validator';

/** Define y valida los datos aceptados para crear una tarea por HTTP. */
export class CrearTareaDto {
  @ApiProperty({ example: 'Preparar presentación', maxLength: 120 })
  @IsString()
  @IsNotEmpty()
  @MaxLength(120)
  titulo!: string;

  @ApiProperty({ example: 'Revisar las diapositivas antes de exponer', maxLength: 500 })
  @IsString()
  @IsNotEmpty()
  @MaxLength(500)
  descripcion!: string;

  @ApiPropertyOptional({ example: 1, description: 'ID de una categoría existente.' })
  @IsOptional()
  @IsInt()
  @Min(1)
  categoriaId?: number;
}
