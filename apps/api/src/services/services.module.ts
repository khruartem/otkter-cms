import { Module } from '@nestjs/common';
import { ServicesController } from './services.controller.js';
import { ServicesService } from './services.service.js';
import { PrismaModule } from '../prisma/prisma.module.js';
import { OrderingModule } from '../ordering/ordering.module.js';
import { ServiceOrderingAdapter } from './adapters/service-ordering.adapter.js';
import { ServiceResponseMapper } from './mappers/service-response.mapper.js';
import { ImagesModule } from '../images/images.module.js';
import { PersonsModule } from '../persons/persons.module.js';
import { PhotosModule } from '../photos/photos.module.js';
import { ServicePersonsController } from './service-persons.controller.js';

@Module({
  controllers: [ServicesController, ServicePersonsController],
  providers: [ServicesService, ServiceOrderingAdapter, ServiceResponseMapper],
  imports: [
    PrismaModule,
    OrderingModule,
    ImagesModule,
    PersonsModule,
    PhotosModule,
  ],
})
export class ServicesModule {}
