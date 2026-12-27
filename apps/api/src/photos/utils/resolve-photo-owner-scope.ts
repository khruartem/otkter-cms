import type { PhotoOwnerFields, PhotoOwnerScope } from '../types.js';

function countNonNullIds(photoOwnerFields: PhotoOwnerFields): number {
  let count = 0;

  for (const value of Object.values(photoOwnerFields)) {
    if (value !== null) count++;
  }

  return count;
}

export function resolvePhotoOwnerScope(
  photoOwnerFields: PhotoOwnerFields,
): PhotoOwnerScope {
  const { projectId, serviceId, personId, productId } = photoOwnerFields;

  if (countNonNullIds({ projectId, serviceId, personId, productId }) !== 1) {
    throw new Error('Photo must have exactly one owner.');
  }

  if (projectId !== null) {
    return {
      type: 'project',
      projectId,
    };
  }

  if (serviceId !== null) {
    return {
      type: 'service',
      serviceId,
    };
  }

  if (personId !== null) {
    return {
      type: 'person',
      personId,
    };
  }

  if (productId !== null) {
    return {
      type: 'product',
      productId,
    };
  }

  throw new Error('Photo must have exactly one owner.');
}
