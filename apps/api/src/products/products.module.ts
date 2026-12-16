import { Module } from '@nestjs/common';

import { PrismaModule } from '../prisma/prisma.module.js';
import { ImagesModule } from '../images/images.module.js';
import { CategoriesModule } from '../categories/categories.module.js';
import { PhotosModule } from '../photos/photos.module.js';
import { OrderingModule } from '../ordering/ordering.module.js';

import { ProductsController } from './products.controller.js';
import { ProductCharacteristicListsController } from './product-characteristic-lists.controller.js';
import { ProductCharacteristicsController } from './product-characteristics.controller.js';

import { ProductsService } from './products.service.js';
import { ProductCharacteristicListsService } from './product-characteristic-lists.service.js';
import { ProductCharacteristicsService } from './product-characteristic.service.js';

import { ProductResponseMapper } from './mappers/product-response.mapper.js';
import { ProductOrderingAdapter } from './adapters/product-ordering.adapter.js';

@Module({
  controllers: [
    ProductsController,
    ProductCharacteristicListsController,
    ProductCharacteristicsController,
  ],
  providers: [
    ProductsService,
    ProductCharacteristicListsService,
    ProductCharacteristicsService,
    ProductResponseMapper,
    ProductOrderingAdapter,
  ],
  imports: [
    PrismaModule,
    ImagesModule,
    CategoriesModule,
    PhotosModule,
    OrderingModule,
  ],
})
export class ProductsModule {}
