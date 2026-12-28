import { Injectable, NotFoundException } from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service.js';
import { OrderingService } from '../ordering/ordering.service.js';
import { PhotoOrderingAdapter } from './adapters/photo-ordering.adapter.js';

import { CreatePhotoDto } from './dto/create-photo.dto.js';

import { handlePrismaError } from '../prisma/utils/handle-prisma-error.js';

import { projectPhotoErrorMessages } from './config/project-photo-error-messages.js';
import { servicePhotoErrorMessages } from './config/service-photo-error-messages.js';
import { personPhotoErrorMessages } from './config/person-photo-error-messages.js';
import { productPhotoErrorMessages } from './config/product-photo-error-messages.js';
import { photoErrorMessages } from './config/photo-error-messages.js';

import { photoDetailsInclude } from './config/photo-details-include.js';

import type { PhotoDetails, PhotoOwnerScope } from './types.js';
import { resolvePhotoOwnerScope } from './utils/resolve-photo-owner-scope.js';

@Injectable()
export class PhotosService {
  constructor(
    private readonly prismaService: PrismaService,
    private readonly orderingService: OrderingService,
  ) {}

  async createForProject(
    projectId: string,
    dto: CreatePhotoDto,
  ): Promise<PhotoDetails> {
    try {
      return await this.prismaService.photo.create({
        data: {
          sortOrder: dto.sortOrder,
          project: {
            connect: { id: projectId },
          },
          image: {
            connect: { id: dto.imageId },
          },
        },
        include: photoDetailsInclude,
      });
    } catch (error) {
      handlePrismaError(error, projectPhotoErrorMessages);
    }
  }

  async createForPerson(
    personId: string,
    dto: CreatePhotoDto,
  ): Promise<PhotoDetails> {
    try {
      return await this.prismaService.photo.create({
        data: {
          sortOrder: dto.sortOrder,
          person: {
            connect: { id: personId },
          },
          image: {
            connect: { id: dto.imageId },
          },
        },
        include: photoDetailsInclude,
      });
    } catch (error) {
      handlePrismaError(error, personPhotoErrorMessages);
    }
  }

  async createForService(
    serviceId: string,
    dto: CreatePhotoDto,
  ): Promise<PhotoDetails> {
    try {
      return await this.prismaService.photo.create({
        data: {
          sortOrder: dto.sortOrder,
          service: {
            connect: { id: serviceId },
          },
          image: {
            connect: { id: dto.imageId },
          },
        },
        include: photoDetailsInclude,
      });
    } catch (error) {
      handlePrismaError(error, servicePhotoErrorMessages);
    }
  }

  async createForProduct(
    productId: string,
    dto: CreatePhotoDto,
  ): Promise<PhotoDetails> {
    try {
      return await this.prismaService.photo.create({
        data: {
          sortOrder: dto.sortOrder,
          product: {
            connect: { id: productId },
          },
          image: {
            connect: { id: dto.imageId },
          },
        },
        include: photoDetailsInclude,
      });
    } catch (error) {
      handlePrismaError(error, productPhotoErrorMessages);
    }
  }

  async remove(id: string): Promise<void> {
    try {
      const photoOwnerFields = await this.prismaService.photo.findUniqueOrThrow(
        {
          where: { id },
          select: {
            projectId: true,
            serviceId: true,
            personId: true,
            productId: true,
          },
        },
      );

      const scope = resolvePhotoOwnerScope(photoOwnerFields);

      const photoOrderingAdapter = new PhotoOrderingAdapter(scope);

      await this.orderingService.removeEntity(photoOrderingAdapter, (tx) =>
        tx.photo.delete({
          where: { id, ...photoOrderingAdapter.ownerWhere },
          select: { sortOrder: true },
        }),
      );
    } catch (error) {
      handlePrismaError(error, photoErrorMessages);
    }
  }

  private async ensureOwnerExists(scope: PhotoOwnerScope): Promise<void> {
    switch (scope.type) {
      case 'project':
        const { projectId } = scope;

        const project = await this.prismaService.project.findUnique({
          where: {
            id: projectId,
          },
          select: {
            id: true,
          },
        });

        if (!project) {
          throw new NotFoundException('Проект не найден!');
        }
        return;
      case 'service':
        const { serviceId } = scope;

        const service = await this.prismaService.service.findUnique({
          where: {
            id: serviceId,
          },
          select: {
            id: true,
          },
        });

        if (!service) {
          throw new NotFoundException('Услуга не найдена!');
        }
        return;
      case 'person':
        const { personId } = scope;

        const person = await this.prismaService.person.findUnique({
          where: {
            id: personId,
          },
          select: {
            id: true,
          },
        });

        if (!person) {
          throw new NotFoundException('Персона не найдена!');
        }
        return;
      case 'product':
        const { productId } = scope;

        const product = await this.prismaService.product.findUnique({
          where: {
            id: productId,
          },
          select: {
            id: true,
          },
        });

        if (!product) {
          throw new NotFoundException('Товар не найден!');
        }
        return;
      default:
        const exhaustiveCheck: never = scope;

        throw new Error(
          `Unsupported scope: ${JSON.stringify(exhaustiveCheck)}`,
        );
    }
  }

  async reorder(scope: PhotoOwnerScope, ids: string[]): Promise<void> {
    await this.ensureOwnerExists(scope);

    const normalizedIds = ids.map((id) => id.toLowerCase());

    const photoOrderingAdapter = new PhotoOrderingAdapter(scope);

    await this.orderingService.reorder(normalizedIds, photoOrderingAdapter);
  }

  async insertIntoOrder(
    scope: PhotoOwnerScope,
    id: string,
    position: number,
  ): Promise<void> {
    await this.ensureOwnerExists(scope);

    const normalizedId = id.toLowerCase();

    const photoOrderingAdapter = new PhotoOrderingAdapter(scope);

    await this.orderingService.insertIntoOrder(
      normalizedId,
      position,
      photoOrderingAdapter,
    );
  }

  async removeFromOrder(scope: PhotoOwnerScope, id: string): Promise<void> {
    await this.ensureOwnerExists(scope);

    const normalizedId = id.toLowerCase();

    const photoOrderingAdapter = new PhotoOrderingAdapter(scope);

    await this.orderingService.removeFromOrder(
      normalizedId,
      photoOrderingAdapter,
    );
  }
}
