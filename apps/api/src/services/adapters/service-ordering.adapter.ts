import { Injectable } from '@nestjs/common';

import type { Prisma } from '../../generated/prisma/client.js';
import type { OrderingAdapter } from '../../ordering/types.js';

@Injectable()
export class ServiceOrderingAdapter implements OrderingAdapter {
  readonly lockKey = 'services';

  async findOrdered(tx: Prisma.TransactionClient): Promise<{ id: string }[]> {
    return tx.service.findMany({
      where: {
        sortOrder: {
          not: null,
        },
      },
      select: { id: true },
      orderBy: [{ sortOrder: 'asc' }, { id: 'asc' }],
    });
  }

  async clearOrder(tx: Prisma.TransactionClient): Promise<void> {
    await tx.service.updateMany({
      where: {
        sortOrder: {
          not: null,
        },
      },
      data: {
        sortOrder: null,
      },
    });
  }

  async setOrder(
    tx: Prisma.TransactionClient,
    id: string,
    sortOrder: number,
  ): Promise<void> {
    await tx.service.update({
      where: {
        id,
      },
      data: {
        sortOrder,
      },
    });
  }

  async findById(
    tx: Prisma.TransactionClient,
    id: string,
  ): Promise<{ id: string; sortOrder: number | null } | null> {
    return tx.service.findUnique({
      where: { id },
      select: {
        id: true,
        sortOrder: true,
      },
    });
  }
}
