import { Injectable } from '@nestjs/common';

import { ImageResponseMapper } from '../../images/mappers/image-response.mapper.js';
import { PersonParticipantResponseMapper } from '../../persons/mappers/person-participant-response.mapper.js';
import { PhotoResponseMapper } from '../../photos/mappers/photo-response.mapper.js';

import { ResponseServiceDto } from '../dto/response-service.dto.js';

import type { ServiceDetails } from '../types.js';

@Injectable()
export class ServiceResponseMapper {
  constructor(
    private readonly imageResponseMapper: ImageResponseMapper,
    private readonly personParticipantResponseMapper: PersonParticipantResponseMapper,
    private readonly photoResponseMapper: PhotoResponseMapper,
  ) {}

  toDto(service: ServiceDetails): ResponseServiceDto {
    const {
      id,
      slug,
      title,
      shortDescription,
      description,
      sortOrder,
      image,
      poster,
      preview,
      icon,
      categoryIcon,
      persons,
      photos,
      createdAt,
      updatedAt,
      publicationStatus,
    } = service;

    return {
      id,
      slug,
      title,
      shortDescription,
      description,
      sortOrder,
      image: image ? this.imageResponseMapper.toDto(image) : null,
      poster: poster ? this.imageResponseMapper.toDto(poster) : null,
      preview: preview ? this.imageResponseMapper.toDto(preview) : null,
      icon: icon ? this.imageResponseMapper.toDto(icon) : null,
      categoryIcon: categoryIcon
        ? this.imageResponseMapper.toDto(categoryIcon)
        : null,
      persons: persons.map((person) =>
        this.personParticipantResponseMapper.toDto(person),
      ),
      photos: photos.map((photo) => this.photoResponseMapper.toDto(photo)),
      createdAt,
      updatedAt,
      publicationStatus,
    };
  }
}
