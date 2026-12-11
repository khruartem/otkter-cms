import { IsOptional, IsString } from 'class-validator';

export class CreateProductCharacteristicListDto {
  @IsOptional()
  @IsString()
  title?: string | null;
}
