import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, MaxLength } from 'class-validator';

/** Define las propiedades permitidas al crear una categoría. */
export class CrearCategoriaDto {
  @ApiProperty({ example: 'Estudio', maxLength: 60 })
  @IsString()
  @IsNotEmpty()
  @MaxLength(60)
  nombre!: string;
}
