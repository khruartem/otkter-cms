import { PartialType } from '@nestjs/mapped-types';
import { CreateProductCharacteristicListDto } from './create-product-characteristic-list.dto.js';

export class UpdateProductCharacteristicListDto extends PartialType(
  CreateProductCharacteristicListDto,
) {}
