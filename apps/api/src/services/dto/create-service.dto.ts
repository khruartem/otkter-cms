import { IsNotEmpty, IsOptional, IsString, IsUUID } from 'class-validator';

export class CreateServiceDto {
  @IsString()
  @IsNotEmpty()
  slug!: string;

  @IsString()
  @IsNotEmpty()
  title!: string;

  @IsOptional()
  @IsString()
  shortDescription?: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsUUID()
  imageId?: string;

  @IsOptional()
  @IsUUID()
  posterId?: string;

  @IsOptional()
  @IsUUID()
  previewId?: string;

  @IsOptional()
  @IsUUID()
  iconId?: string;

  @IsOptional()
  @IsUUID()
  categoryIconId?: string;
}
