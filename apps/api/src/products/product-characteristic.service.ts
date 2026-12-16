import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service.js';

import { CreateProductCharacteristicDto } from './dto/create-product-characteristic.dto.js';

import { handlePrismaError } from '../prisma/utils/handle-prisma-error.js';
import { productCharacteristicErrorMessages } from './config/product-characteristic-error-messages.js';

import type { ProductCharacteristic } from '../generated/prisma/client.js';
import { UpdateProductCharacteristicDto } from './dto/update-product-characteristic.dto.js';

@Injectable()
export class ProductCharacteristicsService {
  constructor(private readonly prismaService: PrismaService) {}

  private validateAttributes(
    color: string | null | undefined,
    text: string | null | undefined,
  ): void {
    if (color == null && text == null) {
      throw new BadRequestException(
        'Характеристика должна содержать хотя бы один атрибут: цвет или текст.',
      );
    }
  }

  async create(
    characteristicListId: string,
    dto: CreateProductCharacteristicDto,
  ): Promise<ProductCharacteristic> {
    const { color, text } = dto;
    this.validateAttributes(color, text);

    try {
      return await this.prismaService.productCharacteristic.create({
        data: {
          ...dto,
          characteristicList: {
            connect: { id: characteristicListId },
          },
        },
      });
    } catch (error) {
      handlePrismaError(error, productCharacteristicErrorMessages);
    }
  }

  async update(
    id: string,
    dto: UpdateProductCharacteristicDto,
  ): Promise<ProductCharacteristic> {
    try {
      const characteristic =
        await this.prismaService.productCharacteristic.findUniqueOrThrow({
          where: { id },
        });

      const nextColor =
        dto.color === undefined ? characteristic.color : dto.color;
      const nextText = dto.text === undefined ? characteristic.text : dto.text;

      this.validateAttributes(nextColor, nextText);
      return await this.prismaService.productCharacteristic.update({
        where: { id },
        data: {
          ...dto,
        },
      });
    } catch (error) {
      handlePrismaError(error, productCharacteristicErrorMessages);
    }
  }
}
