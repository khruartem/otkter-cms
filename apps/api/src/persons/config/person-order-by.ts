import { Prisma } from '../../generated/prisma/client.js';

export const personOrderBy = [
  { sortOrder: 'asc' },
  { createdAt: 'asc' },
  { id: 'asc' },
] as const satisfies Prisma.PersonOrderByWithRelationInput[];
