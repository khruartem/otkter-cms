import { Injectable } from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service.js';

import { CreateProductCharacteristicListDto } from './dto/create-product-characteristic-list.dto.js';
import { UpdateProductCharacteristicListDto } from './dto/update-product-characteristic-list.dto.js';

import { productCharacteristicListDetailsInclude } from './config/product-characteristic-list-details-include.js';
import { productCharacteristicListErrorMessages } from './config/product-characteristic-list-error-messages.js';

import { handlePrismaError } from '../prisma/utils/handle-prisma-error.js';

import type { ProductCharacteristicListDetails } from './types.js';

@Injectable()
export class ProductCharacteristicListsService {
  constructor(private readonly prismaService: PrismaService) {}

  async create(
    productId: string,
    dto: CreateProductCharacteristicListDto,
  ): Promise<ProductCharacteristicListDetails> {
    try {
      return await this.prismaService.productCharacteristicList.create({
        data: {
          ...dto,
          product: {
            connect: { id: productId },
          },
        },
        include: productCharacteristicListDetailsInclude,
      });
    } catch (error) {
      handlePrismaError(error, productCharacteristicListErrorMessages);
    }
  }

  async update(
    id: string,
    dto: UpdateProductCharacteristicListDto,
  ): Promise<ProductCharacteristicListDetails> {
    try {
      return await this.prismaService.productCharacteristicList.update({
        where: { id },
        data: {
          ...dto,
        },
        include: productCharacteristicListDetailsInclude,
      });
    } catch (error) {
      handlePrismaError(error, productCharacteristicListErrorMessages);
    }
  }

  async remove(id: string): Promise<void> {
    try {
      await this.prismaService.productCharacteristicList.delete({
        where: { id },
      });
    } catch (error) {
      handlePrismaError(error, productCharacteristicListErrorMessages);
    }
  }
}
