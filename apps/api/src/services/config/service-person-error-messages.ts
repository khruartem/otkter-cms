import type { PrismaErrorMessages } from '../../prisma/types.js';

export const servicePersonErrorMessages = {
  P2003: 'Указана несуществующая услуга или персона.',
  P2025: 'Персона не привязана к услуге.',
} as const satisfies PrismaErrorMessages;
