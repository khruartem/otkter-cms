import { Module } from '@nestjs/common';

import { ImagesModule } from '../images/images.module.js';
import { PrismaModule } from '../prisma/prisma.module.js';
import { CategoriesModule } from '../categories/categories.module.js';
import { SocialMediasModule } from '../social-medias/social-medias.module.js';
import { PhotosModule } from '../photos/photos.module.js';
import { OrderingModule } from '../ordering/ordering.module.js';

import { PersonsController } from './persons.controller.js';

import { PersonsService } from './persons.service.js';
import { PersonResponseMapper } from './mappers/person-response.mapper.js';
import { PersonOrderingAdapter } from './adapters/person-ordering.adapter.js';
import { PersonParticipantResponseMapper } from './mappers/person-participant-response.mapper.js';

@Module({
  controllers: [PersonsController],
  providers: [
    PersonsService,
    PersonResponseMapper,
    PersonParticipantResponseMapper,
    PersonOrderingAdapter,
  ],
  imports: [
    PrismaModule,
    ImagesModule,
    CategoriesModule,
    SocialMediasModule,
    PhotosModule,
    OrderingModule,
  ],
  exports: [PersonResponseMapper, PersonParticipantResponseMapper],
})
export class PersonsModule {}
