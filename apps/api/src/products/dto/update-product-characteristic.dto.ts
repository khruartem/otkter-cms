import { PartialType } from '@nestjs/mapped-types';
import { CreateProductCharacteristicDto } from './create-product-characteristic.dto.js';

export class UpdateProductCharacteristicDto extends PartialType(
  CreateProductCharacteristicDto,
) {}
