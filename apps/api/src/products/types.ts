import type { Prisma } from '../generated/prisma/client.js';
import { productDetailsInclude } from './config/product-details-include.js';

export type ProductDetails = Prisma.ProductGetPayload<{
  include: typeof productDetailsInclude;
}>;
