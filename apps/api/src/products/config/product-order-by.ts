import type { Prisma } from '../../generated/prisma/client.js';

export const productOrderBy = [
  { sortOrder: 'asc' },
  { createdAt: 'asc' },
  { id: 'asc' },
] as const satisfies Prisma.ProductOrderByWithRelationInput[];
