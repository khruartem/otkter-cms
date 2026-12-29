import { photoDetailsInclude } from './config/photo-details-include.js';

import type { Photo, Prisma } from '../generated/prisma/client.js';
import type { PrismaErrorMessages } from '../prisma/types.js';

export type PhotoDetails = Prisma.PhotoGetPayload<{
  include: typeof photoDetailsInclude;
}>;

export type PhotoOwnerScope =
  | {
      type: 'project';
      projectId: string;
    }
  | {
      type: 'service';
      serviceId: string;
    }
  | {
      type: 'person';
      personId: string;
    }
  | {
      type: 'product';
      productId: string;
    };

export type PhotoOwnerFields = Pick<
  Photo,
  'personId' | 'productId' | 'projectId' | 'serviceId'
>;

export type PhotoOwnerWhere =
  | {
      projectId: string;
    }
  | {
      serviceId: string;
    }
  | {
      personId: string;
    }
  | {
      productId: string;
    };

export type PhotoOwnerCreateData =
  | (Required<Pick<Prisma.PhotoCreateInput, 'project'>> & {
      service?: never;
      person?: never;
      product?: never;
    })
  | (Required<Pick<Prisma.PhotoCreateInput, 'service'>> & {
      project?: never;
      person?: never;
      product?: never;
    })
  | (Required<Pick<Prisma.PhotoCreateInput, 'person'>> & {
      project?: never;
      service?: never;
      product?: never;
    })
  | (Required<Pick<Prisma.PhotoCreateInput, 'product'>> & {
      project?: never;
      service?: never;
      person?: never;
    });

export type PhotoCreateConfig = {
  ownerData: PhotoOwnerCreateData;
  errorMessages: PrismaErrorMessages;
};
