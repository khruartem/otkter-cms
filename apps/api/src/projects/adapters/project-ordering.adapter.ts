import { Injectable } from '@nestjs/common';

import type { Prisma } from '../../generated/prisma/client.js';
import type { OrderingAdapter } from '../../ordering/types.js';

@Injectable()
export class ProjectOrderingAdapter implements OrderingAdapter {
  readonly lockKey = 'projects';

  async findOrdered(tx: Prisma.TransactionClient): Promise<{ id: string }[]> {
    return tx.project.findMany({
      where: {
        sortOrder: {
          not: null,
        },
      },
      select: { id: true },
      orderBy: [{ sortOrder: 'asc' }, { id: 'asc' }],
    });
  }

  async clearOrdered(tx: Prisma.TransactionClient): Promise<void> {
    await tx.project.updateMany({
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
    await tx.project.update({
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
    return tx.project.findUnique({
      where: { id },
      select: {
        id: true,
        sortOrder: true,
      },
    });
  }
}
