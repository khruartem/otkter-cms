import { Body, Controller, Param, ParseUUIDPipe, Post } from '@nestjs/common';

import { PhotosService } from './photos.service.js';
import { PhotoResponseMapper } from './mappers/photo-response.mapper.js';

import { CreatePhotoDto } from './dto/create-photo.dto.js';
import type { ResponsePhotoDto } from './dto/response-photo.dto.js';

@Controller('projects/:id/photos')
export class ProjectPhotosController {
  constructor(
    private readonly photoService: PhotosService,
    private readonly photoResponseMapper: PhotoResponseMapper,
  ) {}

  @Post()
  async createPhoto(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: CreatePhotoDto,
  ): Promise<ResponsePhotoDto> {
    const photo = await this.photoService.createForProject(id, dto);

    return this.photoResponseMapper.toDto(photo);
  }
}
