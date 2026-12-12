import { Module } from '@nestjs/common';

import { PrismaModule } from '../prisma/prisma.module.js';
import { ImagesModule } from '../images/images.module.js';
import { CategoriesModule } from '../categories/categories.module.js';
import { PhotosModule } from '../photos/photos.module.js';

import { ProductsController } from './products.controller.js';

import { ProductsService } from './products.service.js';
import { ProductResponseMapper } from './mappers/product-response.mapper.js';
import { ProductOrderingAdapter } from './adapters/product-ordering.adapter.js';
import { OrderingModule } from '../ordering/ordering.module.js';

@Module({
  controllers: [ProductsController],
  providers: [ProductsService, ProductResponseMapper, ProductOrderingAdapter],
  imports: [
    PrismaModule,
    ImagesModule,
    CategoriesModule,
    PhotosModule,
    OrderingModule,
  ],
})
export class ProductsModule {}
