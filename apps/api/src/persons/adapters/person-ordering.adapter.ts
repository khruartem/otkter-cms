import { Injectable } from '@nestjs/common';

import type { Prisma } from '../../generated/prisma/client.js';
import type { OrderingAdapter } from '../../ordering/types.js';

@Injectable()
export class PersonOrderingAdapter implements OrderingAdapter {
  readonly lockKey = 'persons';

  async findOrdered(tx: Prisma.TransactionClient): Promise<{ id: string }[]> {
    return tx.person.findMany({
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
    await tx.person.updateMany({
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
    await tx.person.update({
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
    return tx.person.findUnique({
      where: { id },
      select: {
        id: true,
        sortOrder: true,
      },
    });
  }
}
