import type { PrismaErrorMessages } from '../../prisma/types.js';

import { photoErrorMessages } from './photo-error-messages.js';

export const servicePhotoErrorMessages = {
  ...photoErrorMessages,
  P2025: 'Услуга или изображение не найдены!',
} as const satisfies PrismaErrorMessages;
