import { Module } from '@nestjs/common';
import { ServicesController } from './services.controller.js';
import { ServicesService } from './services.service.js';
import { PrismaModule } from '../prisma/prisma.module.js';

@Module({
  controllers: [ServicesController],
  providers: [ServicesService],
  imports: [PrismaModule],
})
export class ServicesModule {}
