import { Injectable } from '@nestjs/common';

import { CategoryResponseMapper } from '../../categories/mappers/category-response.mapper.js';
import { ImageResponseMapper } from '../../images/mappers/image-response.mapper.js';
import { PhotoResponseMapper } from '../../photos/mappers/photo-response.mapper.js';

import type { ResponseProductDto } from '../dto/response-product.dto.js';
import type {
  ProductCharacteristicListDetails,
  ProductDetails,
} from '../types.js';
import type { ProductCharacteristic } from '../../generated/prisma/client.js';
import type { ResponseProductCharacteristicDto } from '../dto/response-product-characteristic.dto.js';
import type { ResponseProductCharacteristicListDto } from '../dto/response-product-characteristic-list.dto.js';

@Injectable()
export class ProductResponseMapper {
  constructor(
    private readonly imageResponseMapper: ImageResponseMapper,
    private readonly categoryResponseMapper: CategoryResponseMapper,
    private readonly photoResponseMapper: PhotoResponseMapper,
  ) {}

  toDto(product: ProductDetails): ResponseProductDto {
    const {
      id,
      slug,
      title,
      shortDescription,
      description,
      sortOrder,
      image,
      poster,
      preview,
      icon,
      price,
      categories,
      isAvailable,
      requiresCharacteristics,
      characteristicLists,
      photos,
      createdAt,
      updatedAt,
      publicationStatus,
    } = product;

    return {
      id,
      slug,
      title,
      shortDescription,
      description,
      sortOrder,
      price: price?.toFixed(2) ?? null,
      image: image ? this.imageResponseMapper.toDto(image) : null,
      poster: poster ? this.imageResponseMapper.toDto(poster) : null,
      preview: preview ? this.imageResponseMapper.toDto(preview) : null,
      icon: icon ? this.imageResponseMapper.toDto(icon) : null,
      isAvailable,
      requiresCharacteristics,
      characteristicLists: characteristicLists.map((list) =>
        this.toCharacteristicListDto(list),
      ),
      categories: categories.map(({ category }) =>
        this.categoryResponseMapper.toDto(category),
      ),
      photos: photos.map((photo) => this.photoResponseMapper.toDto(photo)),
      createdAt,
      updatedAt,
      publicationStatus,
    };
  }

  toCharacteristicListDto(
    list: ProductCharacteristicListDetails,
  ): ResponseProductCharacteristicListDto {
    const { id, title, characteristics } = list;

    return {
      id,
      title,
      characteristics: characteristics.map((characteristic) =>
        this.toCharacteristicDto(characteristic),
      ),
    };
  }

  toCharacteristicDto(
    characteristic: ProductCharacteristic,
  ): ResponseProductCharacteristicDto {
    const { id, text, color } = characteristic;

    return { id, text, color };
  }
}
