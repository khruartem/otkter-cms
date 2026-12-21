import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service.js';

import { areIdsEqual } from './utils/areIdsEqual.js';

import type { DeleteCallback, OrderingAdapter } from './types.js';
import type { Prisma } from '../generated/prisma/client.js';

@Injectable()
export class OrderingService {
  constructor(private readonly prismaService: PrismaService) {}

  private async acquireOrderingLock(
    tx: Prisma.TransactionClient,
    adapter: OrderingAdapter,
  ): Promise<void> {
    await tx.$executeRaw`
        SELECT pg_advisory_xact_lock(hashtextextended(${adapter.lockKey}::text, 0::bigint))
      `;
  }

  private async applyOrder(
    ids: string[],
    tx: Prisma.TransactionClient,
    adapter: OrderingAdapter,
  ): Promise<void> {
    await adapter.clearOrder(tx);

    for (let i = 0; i < ids.length; i++) {
      await adapter.setOrder(tx, ids[i], i + 1);
    }
  }

  async reorder(ids: string[], adapter: OrderingAdapter): Promise<void> {
    if (new Set(ids).size !== ids.length) {
      throw new BadRequestException('В массиве есть повторяющиеся элементы.');
    }

    await this.prismaService.$transaction(async (tx) => {
      await this.acquireOrderingLock(tx, adapter);

      const ordered = await adapter.findOrdered(tx);

      if (!areIdsEqual(ids, ordered)) {
        throw new BadRequestException(
          'Текущий набор упорядоченных UUID не совпадает с переданным массивом.',
        );
      }

      if (ids.length === 0) return;

      await this.applyOrder(ids, tx, adapter);
    });
  }

  async insertIntoOrder(
    id: string,
    position: number,
    adapter: OrderingAdapter,
  ): Promise<void> {
    await this.prismaService.$transaction(async (tx) => {
      await this.acquireOrderingLock(tx, adapter);

      const item = await adapter.findById(tx, id);

      if (!item) {
        throw new NotFoundException('Объект не найден.');
      }

      if (item.sortOrder !== null) {
        throw new ConflictException('Объект уже участвует в сортировке.');
      }

      const ordered = await adapter.findOrdered(tx);

      if (!(
        position >= 1 &&
        position <= ordered.length + 1 &&
        Number.isInteger(position)
      )) {
        throw new BadRequestException(
          `Позиция должна быть целым числом от 1 до ${ordered.length + 1}.`,
        );
      }

      const ids = ordered.map((item) => item.id);
      ids.splice(position - 1, 0, item.id);

      await this.applyOrder(ids, tx, adapter);
    });
  }

  async removeFromOrder(id: string, adapter: OrderingAdapter): Promise<void> {
    await this.prismaService.$transaction(async (tx) => {
      await this.acquireOrderingLock(tx, adapter);

      const item = await adapter.findById(tx, id);

      if (!item) {
        throw new NotFoundException('Объект не найден.');
      }

      if (item.sortOrder === null) {
        throw new ConflictException('Объект уже исключен из сортировки.');
      }

      const ordered = await adapter.findOrdered(tx);

      const ids = ordered.map((item) => item.id);
      const filteredIds = ids.filter((itemId) => itemId !== id);

      await this.applyOrder(filteredIds, tx, adapter);
    });
  }

  async removeEntity(
    adapter: OrderingAdapter,
    onDelete: DeleteCallback,
  ): Promise<void> {
    await this.prismaService.$transaction(async (tx) => {
      await this.acquireOrderingLock(tx, adapter);

      const { sortOrder } = await onDelete(tx);

      if (sortOrder !== null) {
        const ordered = await adapter.findOrdered(tx);

        const ids = ordered.map((item) => item.id);
        await this.applyOrder(ids, tx, adapter);
      }
    });
  }
}
