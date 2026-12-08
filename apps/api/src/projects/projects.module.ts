import { Module } from '@nestjs/common';

import { ImagesModule } from '../images/images.module.js';
import { PrismaModule } from '../prisma/prisma.module.js';
import { CategoriesModule } from '../categories/categories.module.js';
import { EventsModule } from '../events/events.module.js';
import { PersonsModule } from '../persons/persons.module.js';
import { PhotosModule } from '../photos/photos.module.js';
import { OrderingModule } from '../ordering/ordering.module.js';

import { ProjectsController } from './projects.controller.js';
import { ProjectPersonsController } from './project-persons.controller.js';

import { ProjectsService } from './projects.service.js';
import { ProjectResponseMapper } from './mappers/project-response.mapper.js';
import { ProjectOrderingAdapter } from './adapters/project-ordering.adapter.js';

@Module({
  controllers: [ProjectsController, ProjectPersonsController],
  providers: [ProjectsService, ProjectResponseMapper, ProjectOrderingAdapter],
  imports: [
    PrismaModule,
    ImagesModule,
    CategoriesModule,
    EventsModule,
    PersonsModule,
    PhotosModule,
    OrderingModule,
  ],
})
export class ProjectsModule {}
