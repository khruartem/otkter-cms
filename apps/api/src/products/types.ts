import type { Prisma } from '../generated/prisma/client.js';
import { productCharacteristicListDetailsInclude } from './config/product-characteristic-list-details-include.js';
import { productDetailsInclude } from './config/product-details-include.js';

export type ProductDetails = Prisma.ProductGetPayload<{
  include: typeof productDetailsInclude;
}>;

export type ProductCharacteristicListDetails =
  Prisma.ProductCharacteristicListGetPayload<{
    include: typeof productCharacteristicListDetailsInclude;
  }>;
