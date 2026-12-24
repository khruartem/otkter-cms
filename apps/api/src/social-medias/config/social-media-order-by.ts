import { Prisma } from '../../generated/prisma/client.js';

export const socialMediaOrderBy = [
  { sortOrder: 'asc' },
  { id: 'asc' },
] as const satisfies Prisma.SocialMediaOrderByWithRelationInput[];
