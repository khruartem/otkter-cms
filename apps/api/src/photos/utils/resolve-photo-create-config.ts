import { personPhotoErrorMessages } from '../config/person-photo-error-messages.js';
import { productPhotoErrorMessages } from '../config/product-photo-error-messages.js';
import { projectPhotoErrorMessages } from '../config/project-photo-error-messages.js';
import { servicePhotoErrorMessages } from '../config/service-photo-error-messages.js';

import type { PhotoCreateConfig, PhotoOwnerScope } from '../types.js';

export function resolvePhotoCreateConfig(
  scope: PhotoOwnerScope,
): PhotoCreateConfig {
  switch (scope.type) {
    case 'project':
      const { projectId } = scope;

      return {
        ownerData: {
          project: {
            connect: { id: projectId },
          },
        },
        errorMessages: projectPhotoErrorMessages,
      };
    case 'service':
      const { serviceId } = scope;

      return {
        ownerData: {
          service: {
            connect: { id: serviceId },
          },
        },
        errorMessages: servicePhotoErrorMessages,
      };
    case 'person':
      const { personId } = scope;

      return {
        ownerData: {
          person: {
            connect: { id: personId },
          },
        },
        errorMessages: personPhotoErrorMessages,
      };
    case 'product':
      const { productId } = scope;

      return {
        ownerData: {
          product: {
            connect: { id: productId },
          },
        },
        errorMessages: productPhotoErrorMessages,
      };
    default:
      const exhaustiveCheck: never = scope;

      throw new Error(`Unsupported scope: ${JSON.stringify(exhaustiveCheck)}`);
  }
}
