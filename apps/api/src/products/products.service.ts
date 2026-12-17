import { Injectable, NotFoundException } from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service.js';
import { OrderingService } from '../ordering/ordering.service.js';
import { ProductOrderingAdapter } from './adapters/product-ordering.adapter.js';

import { CreateProductDto } from './dto/create-product.dto.js';
import { UpdateProductDto } from './dto/update-product.dto.js';
import { AssignCategoryDto } from '../categories/dto/assign-category.dto.js';

import { handlePrismaError } from '../prisma/utils/handle-prisma-error.js';

import { productOrderBy } from './config/product-order-by.js';
import { productCategoryErrorMessages } from './config/product-category-error-messages.js';
import { productErrorMessages } from './config/product-error-messages.js';
import { productDetailsInclude } from './config/product-details-include.js';

import type { ProductDetails } from './types.js';
import type { ProductCategory } from '../generated/prisma/client.js';

@Injectable()
export class ProductsService {
  constructor(
    private readonly prismaService: PrismaService,
    private readonly orderingService: OrderingService,
    private readonly productOrderingAdapter: ProductOrderingAdapter,
  ) {}

  async create(dto: CreateProductDto): Promise<ProductDetails> {
    try {
      return await this.prismaService.product.create({
        data: {
          ...dto,
        },
        include: productDetailsInclude,
      });
    } catch (error) {
      handlePrismaError(error, productErrorMessages);
    }
  }

  async findAll(): Promise<ProductDetails[]> {
    return this.prismaService.product.findMany({
      include: productDetailsInclude,
      orderBy: productOrderBy,
    });
  }

  async findOne(id: string): Promise<ProductDetails> {
    const product = await this.prismaService.product.findUnique({
      where: { id },
      include: productDetailsInclude,
    });

    if (!product) {
      throw new NotFoundException('Товар не найден!');
    }

    return product;
  }

  async update(id: string, dto: UpdateProductDto): Promise<ProductDetails> {
    try {
      return await this.prismaService.product.update({
        where: { id },
        data: {
          ...dto,
        },
        include: productDetailsInclude,
      });
    } catch (error) {
      handlePrismaError(error, productErrorMessages);
    }
  }

  async remove(id: string): Promise<void> {
    try {
      await this.orderingService.removeEntity(
        this.productOrderingAdapter,
        (tx) =>
          tx.product.delete({
            where: { id },
            select: { sortOrder: true },
          }),
      );
    } catch (error) {
      handlePrismaError(error, productErrorMessages);
    }
  }

  async assignCategory(
    productId: string,
    dto: AssignCategoryDto,
  ): Promise<ProductCategory> {
    try {
      return await this.prismaService.productCategory.create({
        data: {
          productId,
          ...dto,
        },
      });
    } catch (error) {
      handlePrismaError(error, productCategoryErrorMessages);
    }
  }

  async unassignCategory(productId: string, categoryId: string): Promise<void> {
    try {
      await this.prismaService.productCategory.delete({
        where: {
          productId_categoryId: {
            productId,
            categoryId,
          },
        },
      });
    } catch (error) {
      handlePrismaError(error, productCategoryErrorMessages);
    }
  }

  async reorder(ids: string[]): Promise<void> {
    await this.orderingService.reorder(ids, this.productOrderingAdapter);
  }

  async insertIntoOrder(id: string, position: number): Promise<void> {
    await this.orderingService.insertIntoOrder(
      id,
      position,
      this.productOrderingAdapter,
    );
  }

  async removeFromOrder(id: string): Promise<void> {
    await this.orderingService.removeFromOrder(id, this.productOrderingAdapter);
  }
}
