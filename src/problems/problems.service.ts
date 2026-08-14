import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateProblemDto } from './dto/create-problem.dto';

@Injectable()
export class ProblemsService {
  constructor(private prisma: PrismaService) {}

  async create(data: CreateProblemDto) {
    return this.prisma.problem.create({
      data,
    });
  }

  async findAll() {
    return this.prisma.problem.findMany();
  }
}
