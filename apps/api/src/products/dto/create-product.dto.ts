import {
  IsBoolean,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
  Matches,
  ValidateIf,
} from 'class-validator';

export class CreateProductDto {
  @IsString()
  @IsNotEmpty()
  slug!: string;

  @IsString()
  @IsNotEmpty()
  title!: string;

  @IsOptional()
  @IsString()
  shortDescription?: string | null;

  @IsOptional()
  @IsString()
  description?: string | null;

  @IsOptional()
  @Matches(/^\d{1,8}(?:\.\d{1,2})?$/, {
    message: 'Цена должна содержать от 1 до 8 цифр и до 2 знаков после точки',
  })
  price?: string | null;

  @IsOptional()
  @IsUUID()
  imageId?: string | null;

  @IsOptional()
  @IsUUID()
  posterId?: string | null;

  @IsOptional()
  @IsUUID()
  previewId?: string | null;

  @IsOptional()
  @IsUUID()
  iconId?: string | null;

  @ValidateIf((_, value) => value !== undefined)
  @IsBoolean()
  requiresCharacteristics?: boolean;

  @ValidateIf((_, value) => value !== undefined)
  @IsBoolean()
  isAvailable?: boolean;
}
