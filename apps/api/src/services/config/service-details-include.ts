import { Prisma } from '../../generated/prisma/client.js';

import { personDetailsInclude } from '../../persons/config/person-details-include.js';
import { photoDetailsInclude } from '../../photos/config/photo-details-include.js';

import { photoOrderBy } from '../../photos/config/photo-order-by.js';

export const serviceDetailsInclude = {
  image: true,
  poster: true,
  preview: true,
  icon: true,
  categoryIcon: true,
  persons: {
    include: {
      person: {
        include: personDetailsInclude,
      },
    },
  },
  photos: {
    include: photoDetailsInclude,
    orderBy: photoOrderBy,
  },
} as const satisfies Prisma.ServiceInclude;
