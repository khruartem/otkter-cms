import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Post,
  Put,
} from '@nestjs/common';

import { SocialMediasService } from './social-medias.service.js';
import { SocialMediaResponseMapper } from './mappers/social-media-response.mapper.js';

import { CreateSocialMediaDto } from './dto/create-social-media.dto.js';
import type { ResponseSocialMediaDto } from './dto/response-social-media.dto.js';
import { ReorderDto } from '../ordering/dto/reorder.dto.js';
import { InsertIntoOrderDto } from '../ordering/dto/insert-into-order.dto.js';

@Controller('persons/:personId/social-medias')
export class PersonsSocialMediasController {
  constructor(
    private readonly socialMediasService: SocialMediasService,
    private readonly socialMediaResponseMapper: SocialMediaResponseMapper,
  ) {}

  @Post()
  async createSocialMedia(
    @Param('personId', ParseUUIDPipe) personId: string,
    @Body() dto: CreateSocialMediaDto,
  ): Promise<ResponseSocialMediaDto> {
    const socialMedia = await this.socialMediasService.create(personId, dto);

    return this.socialMediaResponseMapper.toDto(socialMedia);
  }

  @Get()
  async getSocialMedias(
    @Param('personId', ParseUUIDPipe) personId: string,
  ): Promise<ResponseSocialMediaDto[]> {
    const socialMedias = await this.socialMediasService.findAll(personId);

    return socialMedias.map((socialMedia) =>
      this.socialMediaResponseMapper.toDto(socialMedia),
    );
  }

  @Put('order')
  @HttpCode(HttpStatus.NO_CONTENT)
  async reorderSocialMedias(
    @Param('personId', ParseUUIDPipe) personId: string,
    @Body() dto: ReorderDto,
  ): Promise<void> {
    const { ids } = dto;

    await this.socialMediasService.reorder(personId, ids);
  }

  @Put(':id/order')
  @HttpCode(HttpStatus.NO_CONTENT)
  async insertSocialMediaIntoOrder(
    @Param('personId', ParseUUIDPipe) personId: string,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: InsertIntoOrderDto,
  ): Promise<void> {
    const { position } = dto;

    await this.socialMediasService.insertIntoOrder(personId, id, position);
  }

  @Delete(':id/order')
  @HttpCode(HttpStatus.NO_CONTENT)
  async deleteSocialMediaFromOrder(
    @Param('personId', ParseUUIDPipe) personId: string,
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<void> {
    await this.socialMediasService.removeFromOrder(personId, id);
  }
}
