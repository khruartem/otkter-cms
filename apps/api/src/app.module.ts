import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';

import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';

import { EventsModule } from './events/events.module.js';
import { PrismaModule } from './prisma/prisma.module.js';
import { ProjectsModule } from './projects/projects.module.js';
import { StorageModule } from './storage/storage.module.js';
import { ImagesModule } from './images/images.module.js';
import { CategoriesModule } from './categories/categories.module.js';
import { PersonsModule } from './persons/persons.module.js';
import { SocialMediasModule } from './social-medias/social-medias.module.js';
import { PhotosModule } from './photos/photos.module.js';
import { OrderingModule } from './ordering/ordering.module.js';
import { ServicesModule } from './services/services.module.js';
import { ProductsModule } from './products/products.module.js';

@Module({
  imports: [
    EventsModule,
    PrismaModule,
    ProjectsModule,
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '../../.env',
    }),
    StorageModule,
    ImagesModule,
    CategoriesModule,
    PersonsModule,
    SocialMediasModule,
    PhotosModule,
    OrderingModule,
    ServicesModule,
    ProductsModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
