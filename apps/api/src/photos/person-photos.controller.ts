import {
  Body,
  Controller,
  Delete,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Post,
  Put,
} from '@nestjs/common';

import { PhotosService } from './photos.service.js';
import { PhotoResponseMapper } from './mappers/photo-response.mapper.js';

import { CreatePhotoDto } from './dto/create-photo.dto.js';
import type { ResponsePhotoDto } from './dto/response-photo.dto.js';
import { ReorderDto } from '../ordering/dto/reorder.dto.js';
import { InsertIntoOrderDto } from '../ordering/dto/insert-into-order.dto.js';

import type { PhotoOwnerScope } from './types.js';

@Controller('persons/:personId/photos')
export class PersonPhotosController {
  constructor(
    private readonly photosService: PhotosService,
    private readonly photoResponseMapper: PhotoResponseMapper,
  ) {}

  @Post()
  async createPhoto(
    @Param('personId', ParseUUIDPipe) personId: string,
    @Body() dto: CreatePhotoDto,
  ): Promise<ResponsePhotoDto> {
    const scope: PhotoOwnerScope = {
      type: 'person',
      personId,
    };

    const photo = await this.photosService.create(scope, dto);

    return this.photoResponseMapper.toDto(photo);
  }

  @Put('order')
  @HttpCode(HttpStatus.NO_CONTENT)
  async reorderPhotos(
    @Param('personId', ParseUUIDPipe) personId: string,
    @Body() dto: ReorderDto,
  ): Promise<void> {
    const { ids } = dto;

    const scope: PhotoOwnerScope = {
      type: 'person',
      personId,
    };

    await this.photosService.reorder(scope, ids);
  }

  @Put(':id/order')
  @HttpCode(HttpStatus.NO_CONTENT)
  async insertPhotoIntoOrder(
    @Param('personId', ParseUUIDPipe) personId: string,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: InsertIntoOrderDto,
  ): Promise<void> {
    const { position } = dto;

    const scope: PhotoOwnerScope = {
      type: 'person',
      personId,
    };

    await this.photosService.insertIntoOrder(scope, id, position);
  }

  @Delete(':id/order')
  @HttpCode(HttpStatus.NO_CONTENT)
  async deletePhotoFromOrder(
    @Param('personId', ParseUUIDPipe) personId: string,
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<void> {
    const scope: PhotoOwnerScope = {
      type: 'person',
      personId,
    };

    await this.photosService.removeFromOrder(scope, id);
  }
}
