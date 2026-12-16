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

import { ProductsService } from './products.service.js';
import { ProductResponseMapper } from './mappers/product-response.mapper.js';
import { ProductCharacteristicListsService } from './product-characteristic-lists.service.js';

import { CreateProductDto } from './dto/create-product.dto.js';
import type { ResponseProductDto } from './dto/response-product.dto.js';
import { ReorderDto } from '../ordering/dto/reorder.dto.js';
import { InsertIntoOrderDto } from '../ordering/dto/insert-into-order.dto.js';
import { UpdateProductDto } from './dto/update-product.dto.js';
import { AssignCategoryDto } from '../categories/dto/assign-category.dto.js';
import { CreateProductCharacteristicListDto } from './dto/create-product-characteristic-list.dto.js';
import type { ResponseProductCharacteristicListDto } from './dto/response-product-characteristic-list.dto.js';

import type { ProductCategory } from '../generated/prisma/client.js';

@Controller('products')
export class ProductsController {
  constructor(
    private readonly productsService: ProductsService,
    private readonly productResponseMapper: ProductResponseMapper,
    private readonly productCharacteristicListsService: ProductCharacteristicListsService,
  ) {}

  @Post()
  async createProduct(
    @Body() dto: CreateProductDto,
  ): Promise<ResponseProductDto> {
    const product = await this.productsService.create(dto);

    return this.productResponseMapper.toDto(product);
  }

  @Get()
  async getProducts(): Promise<ResponseProductDto[]> {
    const products = await this.productsService.findAll();

    return products.map((product) => this.productResponseMapper.toDto(product));
  }

  @Get(':id')
  async getProduct(
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<ResponseProductDto> {
    const product = await this.productsService.findOne(id);

    return this.productResponseMapper.toDto(product);
  }

  @Put('order')
  @HttpCode(HttpStatus.NO_CONTENT)
  async reorderProducts(@Body() dto: ReorderDto): Promise<void> {
    const { ids } = dto;

    await this.productsService.reorder(ids);
  }

  @Put(':id/order')
  @HttpCode(HttpStatus.NO_CONTENT)
  async insertProductIntoOrder(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: InsertIntoOrderDto,
  ): Promise<void> {
    const { position } = dto;

    await this.productsService.insertIntoOrder(id, position);
  }

  @Delete(':id/order')
  @HttpCode(HttpStatus.NO_CONTENT)
  async deleteProductFromOrder(
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<void> {
    await this.productsService.removeFromOrder(id);
  }

  @Patch(':id')
  async updateProduct(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateProductDto,
  ): Promise<ResponseProductDto> {
    const product = await this.productsService.update(id, dto);

    return this.productResponseMapper.toDto(product);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async deleteProduct(@Param('id', ParseUUIDPipe) id: string): Promise<void> {
    await this.productsService.remove(id);
  }

  @Post(':id/categories')
  async addProductCategory(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: AssignCategoryDto,
  ): Promise<ProductCategory> {
    return this.productsService.assignCategory(id, dto);
  }

  @Delete(':id/categories/:categoryId')
  @HttpCode(HttpStatus.NO_CONTENT)
  async deleteProductCategory(
    @Param('id', ParseUUIDPipe) id: string,
    @Param('categoryId', ParseUUIDPipe) categoryId: string,
  ): Promise<void> {
    await this.productsService.unassignCategory(id, categoryId);
  }

  @Post(':id/characteristic-lists')
  async createCharacteristicList(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: CreateProductCharacteristicListDto,
  ): Promise<ResponseProductCharacteristicListDto> {
    const list = await this.productCharacteristicListsService.create(id, dto);

    return this.productResponseMapper.toCharacteristicListDto(list);
  }
}
