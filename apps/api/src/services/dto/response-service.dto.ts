import type { ResponseImageDto } from '../../images/dto/response-image.dto.js';
import type { ResponsePersonParticipantDto } from '../../persons/dto/response-person-participant.dto.js';
import type { ResponsePhotoDto } from '../../photos/dto/response-photo.dto.js';

import type { PublicationStatus } from '../../generated/prisma/client.js';

export class ResponseServiceDto {
  id: string;
  slug: string;
  title: string;
  shortDescription: string | null;
  description: string | null;
  sortOrder: number | null;
  image: ResponseImageDto | null;
  poster: ResponseImageDto | null;
  preview: ResponseImageDto | null;
  icon: ResponseImageDto | null;
  categoryIcon: ResponseImageDto | null;
  persons: ResponsePersonParticipantDto[];
  photos: ResponsePhotoDto[];
  createdAt: Date;
  updatedAt: Date;
  publicationStatus: PublicationStatus;
}
