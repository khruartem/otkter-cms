import { Prisma } from '../../generated/prisma/client.js';

export const photoOrderBy = [
  { sortOrder: 'asc' },
  { id: 'asc' },
] as const satisfies Prisma.PhotoOrderByWithRelationInput[];
