import { BadRequestException, Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';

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
}
