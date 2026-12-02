import { Prisma } from '../../generated/prisma/client.js';

export const projectOrderBy = [
  { sortOrder: 'asc' },
  { createdAt: 'asc' },
  { id: 'asc' },
] as const satisfies Prisma.ProjectOrderByWithRelationInput[];
