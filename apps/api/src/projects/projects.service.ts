import { Injectable, NotFoundException } from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service.js';
import { OrderingService } from '../ordering/ordering.service.js';
import { ProjectOrderingAdapter } from './adapters/project-ordering.adapter.js';

import { CreateProjectDto } from './dto/create-project.dto.js';
import { UpdateProjectDto } from './dto/update-project.dto.js';
import { AddProjectCategoryDto } from './dto/add-project-category.dto.js';
import { AddPersonParticipantDto } from '../persons/dto/add-person-participant.dto.js';
import { UpdatePersonParticipantDto } from '../persons/dto/update-person-participant.dto.js';

import type { ProjectDetails } from './types.js';
import type {
  ProjectCategory,
  ProjectPerson,
} from '../generated/prisma/client.js';

import { handlePrismaError } from '../prisma/utils/handle-prisma-error.js';
import { handleProjectError } from './utils/handle-project-error.js';

import { projectDetailsInclude } from './config/project-details-include.js';
import { projectCategoryErrorMessages } from './config/project-category-error-messages.js';
import { projectPersonErrorMessages } from './config/project-person-error-messages.js';
import { projectOrderBy } from './config/project-order-by.js';

@Injectable()
export class ProjectsService {
  constructor(
    private readonly prismaService: PrismaService,
    private readonly orderingService: OrderingService,
    private readonly projectOrderingAdapter: ProjectOrderingAdapter,
  ) {}

  async findAll(): Promise<ProjectDetails[]> {
    return this.prismaService.project.findMany({
      include: projectDetailsInclude,
      orderBy: projectOrderBy,
    });
  }

  async findOne(id: string): Promise<ProjectDetails> {
    const project = await this.prismaService.project.findUnique({
      where: { id },
      include: projectDetailsInclude,
    });

    if (!project) {
      throw new NotFoundException('Проект не найден!');
    }

    return project;
  }

  async create(dto: CreateProjectDto): Promise<ProjectDetails> {
    try {
      return await this.prismaService.project.create({
        data: {
          ...dto,
        },
        include: projectDetailsInclude,
      });
    } catch (error) {
      handleProjectError(error);
    }
  }

  async update(id: string, dto: UpdateProjectDto): Promise<ProjectDetails> {
    try {
      return await this.prismaService.project.update({
        where: { id },
        data: { ...dto },
        include: projectDetailsInclude,
      });
    } catch (error) {
      handleProjectError(error);
    }
  }

  async remove(id: string): Promise<void> {
    try {
      await this.orderingService.removeEntity(
        this.projectOrderingAdapter,
        (tx) =>
          tx.project.delete({
            where: { id },
            select: { sortOrder: true },
          }),
      );
    } catch (error) {
      handleProjectError(error);
    }
  }

  async assignCategory(
    projectId: string,
    dto: AddProjectCategoryDto,
  ): Promise<ProjectCategory> {
    try {
      return await this.prismaService.projectCategory.create({
        data: {
          projectId,
          ...dto,
        },
      });
    } catch (error) {
      handlePrismaError(error, projectCategoryErrorMessages);
    }
  }

  async unassignCategory(projectId: string, categoryId: string): Promise<void> {
    try {
      await this.prismaService.projectCategory.delete({
        where: {
          projectId_categoryId: {
            projectId,
            categoryId,
          },
        },
      });
    } catch (error) {
      handlePrismaError(error, projectCategoryErrorMessages);
    }
  }

  async assignPerson(
    projectId: string,
    dto: AddPersonParticipantDto,
  ): Promise<ProjectPerson> {
    try {
      return await this.prismaService.projectPerson.create({
        data: {
          projectId,
          ...dto,
        },
      });
    } catch (error) {
      handlePrismaError(error, projectPersonErrorMessages);
    }
  }

  async unassignPerson(id: string): Promise<void> {
    try {
      await this.prismaService.projectPerson.delete({
        where: { id },
      });
    } catch (error) {
      handlePrismaError(error, projectPersonErrorMessages);
    }
  }

  async updatePerson(
    id: string,
    dto: UpdatePersonParticipantDto,
  ): Promise<ProjectPerson> {
    try {
      return await this.prismaService.projectPerson.update({
        where: { id },
        data: {
          ...dto,
        },
      });
    } catch (error) {
      handlePrismaError(error, projectPersonErrorMessages);
    }
  }

  async reorder(ids: string[]): Promise<void> {
    await this.orderingService.reorder(ids, this.projectOrderingAdapter);
  }

  async insertIntoOrder(id: string, position: number): Promise<void> {
    await this.orderingService.insertIntoOrder(
      id,
      position,
      this.projectOrderingAdapter,
    );
  }

  async removeFromOrder(id: string): Promise<void> {
    await this.orderingService.removeFromOrder(id, this.projectOrderingAdapter);
  }
}
