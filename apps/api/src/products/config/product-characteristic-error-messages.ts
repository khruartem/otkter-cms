import type { PrismaErrorMessages } from '../../prisma/types.js';

export const productCharacteristicErrorMessages = {
  P2025: 'Характеристика или группа характеристик не найдены!',
} as const satisfies PrismaErrorMessages;
