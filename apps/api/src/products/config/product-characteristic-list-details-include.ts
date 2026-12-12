import type { Prisma } from '../../generated/prisma/client.js';

export const productCharacteristicListDetailsInclude = {
  characteristics: true,
} as const satisfies Prisma.ProductCharacteristicListInclude;
