import { ConflictException } from '@nestjs/common';

import { Prisma } from '../../generated/prisma/client.js';

import { getConstraintIndex } from '../../prisma/utils/get-constraint-index.js';
import { handlePrismaError } from '../../prisma/utils/handle-prisma-error.js';

import { productErrorMessages } from '../config/product-error-messages.js';

export function handleProductError(error: unknown): never {
  if (!(error instanceof Prisma.PrismaClientKnownRequestError)) {
    throw error;
  }

  if (error.code === 'P2002') {
    const index = getConstraintIndex(error);

    if (index === 'product_slug_key') {
      throw new ConflictException('Товар с таким slug уже существует');
    }

    if (index === 'product_sort_order_key') {
      throw new ConflictException(
        'Товар с таким порядковым номером уже существует',
      );
    }

    throw new ConflictException('Нарушена уникальность данных товара.');
  }

  handlePrismaError(error, productErrorMessages);
}
