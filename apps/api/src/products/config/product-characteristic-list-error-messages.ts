import type { PrismaErrorMessages } from '../../prisma/types.js';

export const productCharacteristicListErrorMessages = {
  P2025: 'Группа характеристик или товар не найдены!',
} as const satisfies PrismaErrorMessages;
