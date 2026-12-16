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

import { ProductCharacteristicsService } from './product-characteristic.service.js';
import { ProductResponseMapper } from './mappers/product-response.mapper.js';

import type { ResponseProductCharacteristicDto } from './dto/response-product-characteristic.dto.js';
import { UpdateProductCharacteristicDto } from './dto/update-product-characteristic.dto.js';

@Controller('product-characteristics')
export class ProductCharacteristicsController {
  constructor(
    private readonly productCharacteristicsService: ProductCharacteristicsService,
    private readonly productResponseMapper: ProductResponseMapper,
  ) {}

  @Patch(':id')
  async updateCharacteristic(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateProductCharacteristicDto,
  ): Promise<ResponseProductCharacteristicDto> {
    const characteristic = await this.productCharacteristicsService.update(
      id,
      dto,
    );

    return this.productResponseMapper.toCharacteristicDto(characteristic);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async deleteCharacteristic(
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<void> {
    await this.productCharacteristicsService.remove(id);
  }
}
