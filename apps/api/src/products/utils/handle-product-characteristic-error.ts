import { BadRequestException } from '@nestjs/common';

import { Prisma } from '../../generated/prisma/client.js';

import { handlePrismaError } from '../../prisma/utils/handle-prisma-error.js';

import { productCharacteristicErrorMessages } from '../config/product-characteristic-error-messages.js';

type PostgresErrorDetails = {
  code: string;
  message: string;
};

function getPostgresErrorDetails(
  error: Prisma.PrismaClientKnownRequestError,
): PostgresErrorDetails | null {
  if (
    typeof error.meta === 'object' &&
    error.meta !== null &&
    'driverAdapterError' in error.meta &&
    typeof error.meta.driverAdapterError === 'object' &&
    error.meta.driverAdapterError !== null &&
    'cause' in error.meta.driverAdapterError &&
    typeof error.meta.driverAdapterError.cause === 'object' &&
    error.meta.driverAdapterError.cause !== null &&
    'kind' in error.meta.driverAdapterError.cause &&
    error.meta.driverAdapterError.cause.kind === 'postgres' &&
    'originalCode' in error.meta.driverAdapterError.cause &&
    typeof error.meta.driverAdapterError.cause.originalCode === 'string' &&
    'originalMessage' in error.meta.driverAdapterError.cause &&
    typeof error.meta.driverAdapterError.cause.originalMessage === 'string'
  ) {
    const code = error.meta.driverAdapterError.cause.originalCode;
    const message = error.meta.driverAdapterError.cause.originalMessage;

    return { code, message };
  }

  return null;
}

export function handleProductCharacteristicError(error: unknown): never {
  if (!(error instanceof Prisma.PrismaClientKnownRequestError)) {
    throw error;
  }

  if (error.code === 'P2039') {
    const postgresErrorDetails = getPostgresErrorDetails(error);

    if (!postgresErrorDetails) {
      throw error;
    }

    const { code, message } = postgresErrorDetails;

    if (
      code === '23514' &&
      message.includes('"product_characteristic_at_least_one_attribute"')
    ) {
      throw new BadRequestException(
        'Характеристика должна содержать хотя бы один атрибут: цвет или текст.',
      );
    }

    throw error;
  }

  handlePrismaError(error, productCharacteristicErrorMessages);
}
