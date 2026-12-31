import { Injectable, NotFoundException } from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service.js';
import { OrderingService } from '../ordering/ordering.service.js';
import { SocialMediaOrderingAdapter } from './adapters/social-media-ordering.adapter.js';

import { CreateSocialMediaDto } from './dto/create-social-media.dto.js';
import { UpdateSocialMediaDto } from './dto/update-social-media.dto.js';

import { handlePrismaError } from '../prisma/utils/handle-prisma-error.js';

import { socialMediaDetailsInclude } from './config/social-media-details-include.js';
import { socialMediaErrorMessages } from './config/social-media-error-messages.js';
import { socialMediaOrderBy } from './config/social-media-order-by.js';

import type { SocialMediaDetails } from './types.js';

@Injectable()
export class SocialMediasService {
  constructor(
    private readonly prismaService: PrismaService,
    private readonly orderingService: OrderingService,
  ) {}

  async create(
    personId: string,
    dto: CreateSocialMediaDto,
  ): Promise<SocialMediaDetails> {
    const { iconId, url, text } = dto;

    try {
      return await this.prismaService.socialMedia.create({
        data: {
          personId,
          iconId,
          url,
          text,
        },
        include: socialMediaDetailsInclude,
      });
    } catch (error) {
      handlePrismaError(error, socialMediaErrorMessages);
    }
  }

  async findAll(personId: string): Promise<SocialMediaDetails[]> {
    return this.prismaService.socialMedia.findMany({
      where: {
        personId,
      },
      orderBy: socialMediaOrderBy,
      include: socialMediaDetailsInclude,
    });
  }

  async findOne(id: string): Promise<SocialMediaDetails> {
    const socialMedia = await this.prismaService.socialMedia.findUnique({
      where: {
        id,
      },
      include: socialMediaDetailsInclude,
    });

    if (!socialMedia) {
      throw new NotFoundException('Соц. сеть не найдена!');
    }

    return socialMedia;
  }

  async update(
    id: string,
    dto: UpdateSocialMediaDto,
  ): Promise<SocialMediaDetails> {
    const { iconId, url, text } = dto;

    try {
      return await this.prismaService.socialMedia.update({
        where: { id },
        data: {
          iconId,
          url,
          text,
        },
        include: socialMediaDetailsInclude,
      });
    } catch (error) {
      handlePrismaError(error, socialMediaErrorMessages);
    }
  }

  async remove(id: string): Promise<void> {
    try {
      const { personId } =
        await this.prismaService.socialMedia.findUniqueOrThrow({
          where: { id },
          select: { personId: true },
        });

      const socialMediaOrderingAdapter = new SocialMediaOrderingAdapter(
        personId,
      );

      await this.orderingService.removeEntity(
        socialMediaOrderingAdapter,
        (tx) =>
          tx.socialMedia.delete({
            where: { id, personId },
            select: { sortOrder: true },
          }),
      );
    } catch (error) {
      handlePrismaError(error, socialMediaErrorMessages);
    }
  }

  private async ensurePersonExists(id: string): Promise<void> {
    const person = await this.prismaService.person.findUnique({
      where: {
        id,
      },
      select: {
        id: true,
      },
    });

    if (!person) {
      throw new NotFoundException('Персона не найдена!');
    }
  }

  async reorder(personId: string, ids: string[]): Promise<void> {
    await this.ensurePersonExists(personId);

    const normalizedIds = ids.map((id) => id.toLowerCase());

    const socialMediaOrderingAdapter = new SocialMediaOrderingAdapter(personId);

    await this.orderingService.reorder(
      normalizedIds,
      socialMediaOrderingAdapter,
    );
  }

  async insertIntoOrder(
    personId: string,
    id: string,
    position: number,
  ): Promise<void> {
    await this.ensurePersonExists(personId);

    const normalizedId = id.toLowerCase();

    const socialMediaOrderingAdapter = new SocialMediaOrderingAdapter(personId);

    await this.orderingService.insertIntoOrder(
      normalizedId,
      position,
      socialMediaOrderingAdapter,
    );
  }

  async removeFromOrder(personId: string, id: string): Promise<void> {
    await this.ensurePersonExists(personId);

    const normalizedId = id.toLowerCase();

    const socialMediaOrderingAdapter = new SocialMediaOrderingAdapter(personId);

    await this.orderingService.removeFromOrder(
      normalizedId,
      socialMediaOrderingAdapter,
    );
  }
}
