import type { PrismaErrorMessages } from '../../prisma/types.js';

export const serviceErrorMessages = {
  P2003: 'Указана несуществующая связанная сущность.',
  P2025: 'Услуга не найдена!',
} as const satisfies PrismaErrorMessages;
