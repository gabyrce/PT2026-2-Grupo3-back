import { IsInt, IsNotEmpty, IsOptional, IsString, Matches, Min } from 'class-validator';

export class CategoriaDto {
  @IsString()
  @IsNotEmpty()
  @Matches(/\S/, { message: 'O nome da categoria não pode estar em branco.' })
  nome: string;

  @IsOptional()
  @IsInt()
  @Min(1)
  categoria_principal_id?: number | null;
}
