import { Injectable } from '@nestjs/common';

import { CategoryResponseMapper } from '../../categories/mappers/category-response.mapper.js';
import { ImageResponseMapper } from '../../images/mappers/image-response.mapper.js';
import { PhotoResponseMapper } from '../../photos/mappers/photo-response.mapper.js';

import type { ResponseProductDto } from '../dto/response-product.dto.js';
import type { ProductDetails } from '../types.js';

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
      categories: categories.map(({ category }) =>
        this.categoryResponseMapper.toDto(category),
      ),
      photos: photos.map((photo) => this.photoResponseMapper.toDto(photo)),
      createdAt,
      updatedAt,
      publicationStatus,
    };
  }
}
