import {
  Body,
  Controller,
  Delete,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
} from '@nestjs/common';
import { ProductCharacteristicListsService } from './product-characteristic-lists.service.js';
import { ProductCharacteristicsService } from './product-characteristic.service.js';
import { ProductResponseMapper } from './mappers/product-response.mapper.js';

import { UpdateProductCharacteristicListDto } from './dto/update-product-characteristic-list.dto.js';
import { CreateProductCharacteristicDto } from './dto/create-product-characteristic.dto.js';
import type { ResponseProductCharacteristicListDto } from './dto/response-product-characteristic-list.dto.js';
import type { ResponseProductCharacteristicDto } from './dto/response-product-characteristic.dto.js';

@Controller('product-characteristic-lists')
export class ProductCharacteristicListsController {
  constructor(
    private readonly productCharacteristicListsService: ProductCharacteristicListsService,
    private readonly productCharacteristicsService: ProductCharacteristicsService,
    private readonly productResponseMapper: ProductResponseMapper,
  ) {}

  @Patch(':id')
  async updateCharacteristicList(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateProductCharacteristicListDto,
  ): Promise<ResponseProductCharacteristicListDto> {
    const list = await this.productCharacteristicListsService.update(id, dto);

    return this.productResponseMapper.toCharacteristicListDto(list);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async deleteCharacteristicList(
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<void> {
    await this.productCharacteristicListsService.remove(id);
  }

  @Post(':id/characteristics')
  async createCharacteristic(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: CreateProductCharacteristicDto,
  ): Promise<ResponseProductCharacteristicDto> {
    const characteristic = await this.productCharacteristicsService.create(
      id,
      dto,
    );

    return this.productResponseMapper.toCharacteristicDto(characteristic);
  }
}
