import type { PrismaErrorMessages } from '../../prisma/types.js';

import { photoErrorMessages } from './photo-error-messages.js';

export const productPhotoErrorMessages = {
  ...photoErrorMessages,
  P2025: 'Товар или изображение не найдены!',
} as const satisfies PrismaErrorMessages;
