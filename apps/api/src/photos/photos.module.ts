import { Module } from '@nestjs/common';

import { ImagesModule } from '../images/images.module.js';
import { PrismaModule } from '../prisma/prisma.module.js';
import { OrderingModule } from '../ordering/ordering.module.js';

import { PhotosController } from './photos.controller.js';
import { ProjectPhotosController } from './project-photos.controller.js';
import { PersonPhotosController } from './person-photos.controller.js';
import { ServicePhotosController } from './service-photos.controller.js';
import { ProductPhotosController } from './product-photos.controller.js';

import { PhotosService } from './photos.service.js';
import { PhotoResponseMapper } from './mappers/photo-response.mapper.js';

@Module({
  providers: [PhotosService, PhotoResponseMapper],
  controllers: [
    PhotosController,
    ProjectPhotosController,
    PersonPhotosController,
    ServicePhotosController,
    ProductPhotosController,
  ],
  imports: [PrismaModule, ImagesModule, OrderingModule],
  exports: [PhotoResponseMapper],
})
export class PhotosModule {}
