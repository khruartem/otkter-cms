import type { Prisma } from '../../generated/prisma/client.js';

import { categoryImagesInclude } from '../../categories/config/category-images-include.js';
import { photoDetailsInclude } from '../../photos/config/photo-details-include.js';
import { productCharacteristicListDetailsInclude } from './product-characteristic-list-details-include.js';

import { photoOrderBy } from '../../photos/config/photo-order-by.js';

export const productDetailsInclude = {
  image: true,
  poster: true,
  preview: true,
  icon: true,
  categories: {
    include: {
      category: {
        include: categoryImagesInclude,
      },
    },
  },
  photos: {
    include: photoDetailsInclude,
    orderBy: photoOrderBy,
  },
  characteristicLists: {
    include: productCharacteristicListDetailsInclude,
  },
} as const satisfies Prisma.ProductInclude;
