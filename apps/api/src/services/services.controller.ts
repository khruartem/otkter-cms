import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Put,
} from '@nestjs/common';
import { ServicesService } from './services.service.js';
import { ServiceResponseMapper } from './mappers/service-response.mapper.js';
import { ResponseServiceDto } from './dto/response-service.dto.js';
import { CreateServiceDto } from './dto/create-service.dto.js';
import { ReorderDto } from '../ordering/dto/reorder.dto.js';
import { InsertIntoOrderDto } from '../ordering/dto/insert-into-order.dto.js';
import { UpdateServiceDto } from './dto/update-service.dto.js';
import { AddPersonParticipantDto } from '../persons/dto/add-person-participant.dto.js';
import { ServicePerson } from '../generated/prisma/client.js';

@Controller('services')
export class ServicesController {
  constructor(
    private readonly servicesService: ServicesService,
    private readonly serviceResponseMapper: ServiceResponseMapper,
  ) {}

  @Get()
  async getServices(): Promise<ResponseServiceDto[]> {
    const services = await this.servicesService.findAll();

    return services.map((service) => this.serviceResponseMapper.toDto(service));
  }

  @Get(':id')
  async getService(
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<ResponseServiceDto> {
    const service = await this.servicesService.findOne(id);

    return this.serviceResponseMapper.toDto(service);
  }

  @Post()
  async createService(
    @Body() dto: CreateServiceDto,
  ): Promise<ResponseServiceDto> {
    const service = await this.servicesService.create(dto);

    return this.serviceResponseMapper.toDto(service);
  }

  @Put('order')
  @HttpCode(HttpStatus.NO_CONTENT)
  async reorderServices(@Body() dto: ReorderDto): Promise<void> {
    const { ids } = dto;

    await this.servicesService.reorder(ids);
  }

  @Put(':id/order')
  @HttpCode(HttpStatus.NO_CONTENT)
  async insertServiceIntoOrder(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: InsertIntoOrderDto,
  ): Promise<void> {
    const { position } = dto;

    await this.servicesService.insertIntoOrder(id, position);
  }

  @Delete(':id/order')
  @HttpCode(HttpStatus.NO_CONTENT)
  async deleteServiceFromOrder(
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<void> {
    await this.servicesService.removeFromOrder(id);
  }

  @Patch(':id')
  async updateService(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateServiceDto,
  ): Promise<ResponseServiceDto> {
    const service = await this.servicesService.update(id, dto);

    return this.serviceResponseMapper.toDto(service);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async deleteService(@Param('id', ParseUUIDPipe) id: string): Promise<void> {
    await this.servicesService.remove(id);
  }

  @Post(':id/persons')
  async addServicePerson(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: AddPersonParticipantDto,
  ): Promise<ServicePerson> {
    return this.servicesService.assignPerson(id, dto);
  }
}
