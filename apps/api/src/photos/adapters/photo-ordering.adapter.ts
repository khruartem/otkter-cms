import { photoOrderBy } from '../config/photo-order-by.js';

import type { Prisma } from '../../generated/prisma/client.js';
import type { OrderingAdapter } from '../../ordering/types.js';
import type { PhotoOwnerScope, PhotoOwnerWhere } from '../types.js';

export class PhotoOrderingAdapter implements OrderingAdapter {
  readonly lockKey: string;
  readonly ownerWhere: Readonly<PhotoOwnerWhere>;

  constructor(scope: PhotoOwnerScope) {
    switch (scope.type) {
      case 'project':
        this.lockKey = `photos:project:${scope.projectId.toLowerCase()}`;
        this.ownerWhere = { projectId: scope.projectId };
        return;
      case 'service':
        this.lockKey = `photos:service:${scope.serviceId.toLowerCase()}`;
        this.ownerWhere = { serviceId: scope.serviceId };
        return;
      case 'person':
        this.lockKey = `photos:person:${scope.personId.toLowerCase()}`;
        this.ownerWhere = { personId: scope.personId };
        return;
      case 'product':
        this.lockKey = `photos:product:${scope.productId.toLowerCase()}`;
        this.ownerWhere = { productId: scope.productId };
        return;
      default:
        const exhaustiveCheck: never = scope;

        throw new Error(
          `Unsupported scope: ${JSON.stringify(exhaustiveCheck)}`,
        );
    }
  }

  async findOrdered(tx: Prisma.TransactionClient): Promise<{ id: string }[]> {
    return tx.photo.findMany({
      where: {
        ...this.ownerWhere,
        sortOrder: {
          not: null,
        },
      },
      select: { id: true },
      orderBy: photoOrderBy,
    });
  }

  async clearOrder(tx: Prisma.TransactionClient): Promise<void> {
    await tx.photo.updateMany({
      where: {
        ...this.ownerWhere,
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
    await tx.photo.update({
      where: {
        ...this.ownerWhere,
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
    return tx.photo.findUnique({
      where: {
        ...this.ownerWhere,
        id,
      },
      select: {
        id: true,
        sortOrder: true,
      },
    });
  }
}
