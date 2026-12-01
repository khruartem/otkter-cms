import type { Prisma } from '../generated/prisma/client.js';

export type DeleteCallback = (
  tx: Prisma.TransactionClient,
) => Promise<{ sortOrder: number | null }>;

export interface OrderingAdapter {
  findOrdered(tx: Prisma.TransactionClient): Promise<{ id: string }[]>;

  // операция должна затрагивать только упорядоченные записи соответствующей области, а не всю таблицу
  clearOrder(tx: Prisma.TransactionClient): Promise<void>;

  setOrder(
    tx: Prisma.TransactionClient,
    id: string,
    sortOrder: number,
  ): Promise<void>;

  findById(
    tx: Prisma.TransactionClient,
    id: string,
  ): Promise<{ id: string; sortOrder: number | null } | null>;

  lockKey: string;
}
