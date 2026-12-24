import type { Prisma } from '../../generated/prisma/client.js';
import type { OrderingAdapter } from '../../ordering/types.js';

import { socialMediaOrderBy } from '../config/social-media-order-by.js';

export class SocialMediaOrderingAdapter implements OrderingAdapter {
  readonly lockKey: string;

  constructor(private readonly personId: string) {
    this.lockKey = `social-medias:person:${personId.toLowerCase()}`;
  }

  async findOrdered(tx: Prisma.TransactionClient): Promise<{ id: string }[]> {
    return tx.socialMedia.findMany({
      where: {
        personId: this.personId,
        sortOrder: {
          not: null,
        },
      },
      select: { id: true },
      orderBy: socialMediaOrderBy,
    });
  }

  async clearOrder(tx: Prisma.TransactionClient): Promise<void> {
    await tx.socialMedia.updateMany({
      where: {
        personId: this.personId,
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
    await tx.socialMedia.update({
      where: {
        id,
        personId: this.personId,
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
    return tx.socialMedia.findUnique({
      where: {
        id,
        personId: this.personId,
      },
      select: {
        id: true,
        sortOrder: true,
      },
    });
  }
}
