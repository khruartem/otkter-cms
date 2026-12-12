import type { ResponseImageDto } from '../../images/dto/response-image.dto.js';
import type { ResponseCategoryDto } from '../../categories/dto/response-category.dto.js';
import type { ResponsePhotoDto } from '../../photos/dto/response-photo.dto.js';
import type { ResponseProductCharacteristicListDto } from './response-product-characteristic-list.dto.js';

import type { PublicationStatus } from '../../generated/prisma/client.js';

export class ResponseProductDto {
  id: string;
  slug: string;
  title: string;
  shortDescription: string | null;
  description: string | null;
  sortOrder: number | null;
  price: string | null;
  image: ResponseImageDto | null;
  poster: ResponseImageDto | null;
  preview: ResponseImageDto | null;
  icon: ResponseImageDto | null;
  categories: ResponseCategoryDto[];
  photos: ResponsePhotoDto[];
  requiresCharacteristics: boolean;
  characteristicLists: ResponseProductCharacteristicListDto[];
  isAvailable: boolean;
  createdAt: Date;
  updatedAt: Date;
  publicationStatus: PublicationStatus;
}
