import type { PrismaErrorMessages } from '../../prisma/types.js';

export const productErrorMessages = {
  P2002: 'Нарушена уникальность данных проекта.',
  P2003: 'Указана несуществующая связанная сущность.',
  P2025: 'Товар не найден!',
} as const satisfies PrismaErrorMessages;
