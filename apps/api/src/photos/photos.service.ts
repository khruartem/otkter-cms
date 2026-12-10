import { Injectable } from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service.js';

import { CreatePhotoDto } from './dto/create-photo.dto.js';

import { handlePrismaError } from '../prisma/utils/handle-prisma-error.js';

import { projectPhotoErrorMessages } from './config/project-photo-error-messages.js';
import { servicePhotoErrorMessages } from './config/service-photo-error-messages.js';
import { personPhotoErrorMessages } from './config/person-photo-error-messages.js';
import { productPhotoErrorMessages } from './config/product-photo-error-messages.js';
import { photoErrorMessages } from './config/photo-error-messages.js';
import { photoDetailsInclude } from './config/photo-details-include.js';

import type { PhotoDetails } from './types.js';

@Injectable()
export class PhotosService {
  constructor(private readonly prismaService: PrismaService) {}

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
      await this.prismaService.photo.delete({
        where: { id },
      });
    } catch (error) {
      handlePrismaError(error, photoErrorMessages);
    }
  }
}
