import { Injectable, NotFoundException } from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service.js';
import { OrderingService } from '../ordering/ordering.service.js';
import { ServiceOrderingAdapter } from './adapters/service-ordering.adapter.js';

import { CreateServiceDto } from './dto/create-service.dto.js';
import { UpdateServiceDto } from './dto/update-service.dto.js';
import { AddPersonParticipantDto } from '../persons/dto/add-person-participant.dto.js';
import { UpdatePersonParticipantDto } from '../persons/dto/update-person-participant.dto.js';

import { handleServiceError } from './utils/handle-service-error.js';
import { handlePrismaError } from '../prisma/utils/handle-prisma-error.js';

import { servicePersonErrorMessages } from './config/service-person-error-messages.js';
import { serviceDetailsInclude } from './config/service-details-include.js';
import { serviceOrderBy } from './config/service-order-by.js';

import type { ServiceDetails } from './types.js';
import type { ServicePerson } from '../generated/prisma/client.js';

@Injectable()
export class ServicesService {
  constructor(
    private readonly prismaService: PrismaService,
    private readonly orderingService: OrderingService,
    private readonly serviceOrderingAdapter: ServiceOrderingAdapter,
  ) {}

  async findAll(): Promise<ServiceDetails[]> {
    return this.prismaService.service.findMany({
      include: serviceDetailsInclude,
      orderBy: serviceOrderBy,
    });
  }

  async findOne(id: string): Promise<ServiceDetails> {
    const service = await this.prismaService.service.findUnique({
      where: { id },
      include: serviceDetailsInclude,
    });

    if (!service) {
      throw new NotFoundException('Услуга не найдена!');
    }

    return service;
  }

  async create(dto: CreateServiceDto): Promise<ServiceDetails> {
    try {
      return await this.prismaService.service.create({
        data: {
          ...dto,
        },
        include: serviceDetailsInclude,
      });
    } catch (error) {
      handleServiceError(error);
    }
  }

  async update(id: string, dto: UpdateServiceDto): Promise<ServiceDetails> {
    try {
      return await this.prismaService.service.update({
        where: {
          id,
        },
        data: {
          ...dto,
        },
        include: serviceDetailsInclude,
      });
    } catch (error) {
      handleServiceError(error);
    }
  }

  async remove(id: string): Promise<void> {
    try {
      await this.orderingService.removeEntity(
        this.serviceOrderingAdapter,
        (tx) =>
          tx.service.delete({
            where: { id },
            select: {
              sortOrder: true,
            },
          }),
      );
    } catch (error) {
      handleServiceError(error);
    }
  }

  async assignPerson(
    serviceId: string,
    dto: AddPersonParticipantDto,
  ): Promise<ServicePerson> {
    try {
      return await this.prismaService.servicePerson.create({
        data: {
          serviceId,
          ...dto,
        },
      });
    } catch (error) {
      handlePrismaError(error, servicePersonErrorMessages);
    }
  }

  async unassignPerson(id: string): Promise<void> {
    try {
      await this.prismaService.servicePerson.delete({
        where: { id },
      });
    } catch (error) {
      handlePrismaError(error, servicePersonErrorMessages);
    }
  }

  async updatePerson(
    id: string,
    dto: UpdatePersonParticipantDto,
  ): Promise<ServicePerson> {
    try {
      return await this.prismaService.servicePerson.update({
        where: { id },
        data: {
          ...dto,
        },
      });
    } catch (error) {
      handlePrismaError(error, servicePersonErrorMessages);
    }
  }

  async reorder(ids: string[]): Promise<void> {
    await this.orderingService.reorder(ids, this.serviceOrderingAdapter);
  }

  async insertIntoOrder(id: string, position: number): Promise<void> {
    await this.orderingService.insertIntoOrder(
      id,
      position,
      this.serviceOrderingAdapter,
    );
  }

  async removeFromOrder(id: string): Promise<void> {
    await this.orderingService.removeFromOrder(id, this.serviceOrderingAdapter);
  }
}
