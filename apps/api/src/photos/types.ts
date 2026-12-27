import { Photo, Prisma } from '../generated/prisma/client.js';

import { photoDetailsInclude } from './config/photo-details-include.js';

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
