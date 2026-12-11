import { IsOptional, IsString, Matches } from 'class-validator';

export class CreateProductCharacteristicDto {
  @IsOptional()
  @IsString()
  @Matches(/^#[0-9a-fA-F]{6}$/, {
    message:
      'Цвет должен быть в шестизначном формате HEX с символом # (например, #1A2B3C).',
  })
  color?: string | null;

  @IsOptional()
  @IsString()
  @Matches(/\S/, {
    message: 'Текст должен содержать хотя бы один непробельный символ.',
  })
  text?: string | null;
}
