import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';

@Injectable()
export class TasksService {
  constructor(private prisma: PrismaService) {}

  async create(authorId: number, dto: CreateTaskDto) {
    const candidates = await this.prisma.user.findMany({
      where: { id: { not: authorId } },
      select: { id: true },
    });

    if (candidates.length === 0) {
      throw new BadRequestException('Need at least 2 users to assign a task');
    }

    const assigneeId =
      candidates[Math.floor(Math.random() * candidates.length)].id;

    return this.prisma.task.create({
      data: {
        title: dto.title,
        description: dto.description,
        authorId,
        assigneeId,
      },
      include: {
        author: { select: { id: true, email: true } },
        assignee: { select: { id: true, email: true } },
      },
    });
  }

  findAll() {
    return this.prisma.task.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        author: { select: { id: true, email: true } },
        assignee: { select: { id: true, email: true } },
      },
    });
  }

  async findOne(id: number) {
    const task = await this.prisma.task.findUnique({
      where: { id },
      include: {
        author: { select: { id: true, email: true } },
        assignee: { select: { id: true, email: true } },
      },
    });
    if (!task) throw new NotFoundException('Task not found');
    return task;
  }

  async update(id: number, authorId: number, dto: UpdateTaskDto) {
    const task = await this.prisma.task.findUnique({ where: { id } });
    if (!task) throw new NotFoundException('Task not found');
    if (task.authorId !== authorId) {
      throw new ForbiddenException('Only author can update task');
    }

    return this.prisma.task.update({
      where: { id },
      data: dto,
      include: {
        author: { select: { id: true, email: true } },
        assignee: { select: { id: true, email: true } },
      },
    });
  }

  async remove(id: number, authorId: number) {
    const task = await this.prisma.task.findUnique({ where: { id } });
    if (!task) throw new NotFoundException('Task not found');
    if (task.authorId !== authorId) {
      throw new ForbiddenException('Only author can delete task');
    }

    return this.prisma.task.delete({ where: { id } });
  }
}
