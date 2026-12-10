import type { PrismaErrorMessages } from '../../prisma/types.js';

export const productCategoryErrorMessages = {
  P2002: 'Категория уже привязана к товару.',
  P2003: 'Указан несуществующий товар или категория.',
  P2025: 'Категория не привязана к товару.',
} as const satisfies PrismaErrorMessages;
