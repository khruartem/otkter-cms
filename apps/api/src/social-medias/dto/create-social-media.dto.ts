import {
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUrl,
  IsUUID,
} from 'class-validator';

export class CreateSocialMediaDto {
  @IsUUID()
  @IsOptional()
  iconId?: string | null;

  @IsUrl({
    require_protocol: true,
    protocols: ['http', 'https'],
  })
  @IsNotEmpty()
  url!: string;

  @IsString()
  @IsNotEmpty()
  text!: string;
}
