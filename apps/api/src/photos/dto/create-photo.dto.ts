import { IsNotEmpty, IsUUID } from 'class-validator';

export class CreatePhotoDto {
  @IsUUID()
  @IsNotEmpty()
  imageId!: string;
}
