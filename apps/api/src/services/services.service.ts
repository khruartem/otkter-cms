import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateServiceDto } from './dto/create-service.dto.js';

@Injectable()
export class ServicesService {
  constructor(
    private readonly prismaService: PrismaService
  ) {}

  async create(dto: CreateServiceDto) {
    
  }
}
