import { ConflictException } from '@nestjs/common';

import { Prisma } from '../../generated/prisma/client.js';

import { getConstraintIndex } from '../../prisma/utils/get-constraint-index.js';
import { handlePrismaError } from '../../prisma/utils/handle-prisma-error.js';

import { serviceErrorMessages } from '../config/service-error-messages.js';

export function handleServiceError(error: unknown): never {
  if (!(error instanceof Prisma.PrismaClientKnownRequestError)) {
    throw error;
  }

  if (error.code === 'P2002') {
    const index = getConstraintIndex(error);

    if (index === 'service_slug_key') {
      throw new ConflictException('Услуга с таким slug уже существует');
    }

    if (index === 'service_sort_order_key') {
      throw new ConflictException(
        'Услуга с таким порядковым номером уже существует',
      );
    }

    throw new ConflictException('Нарушена уникальность данных услуги.');
  }

  handlePrismaError(error, serviceErrorMessages);
}
