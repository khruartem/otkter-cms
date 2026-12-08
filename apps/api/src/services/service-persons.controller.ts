import {
  Body,
  Controller,
  Delete,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Patch,
} from '@nestjs/common';

import { ServicesService } from './services.service.js';
import { UpdatePersonParticipantDto } from '../persons/dto/update-person-participant.dto.js';
import type { ServicePerson } from '../generated/prisma/client.js';

@Controller('service-persons')
export class ServicePersonsController {
  constructor(private readonly servicesService: ServicesService) {}

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async deleteServicePerson(
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<void> {
    await this.servicesService.unassignPerson(id);
  }

  @Patch(':id')
  async updateServicePerson(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdatePersonParticipantDto,
  ): Promise<ServicePerson> {
    return this.servicesService.updatePerson(id, dto);
  }
}
