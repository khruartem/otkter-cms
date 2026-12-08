import { Prisma } from '../../generated/prisma/client.js';

export const serviceOrderBy = [
  { sortOrder: 'asc' },
  { createdAt: 'asc' },
  { id: 'asc' },
] as const satisfies Prisma.ServiceOrderByWithRelationInput[];
