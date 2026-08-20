import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateProblemDto } from './dto/create-problem.dto';

@Injectable()
export class ProblemsService {
  constructor(private prisma: PrismaService) {}

  async create(createProblemDto: CreateProblemDto) {
    return this.prisma.problem.create({
      data: createProblemDto as any,
    });
  }

  findAll() {
    return this.prisma.problem.findMany();
  }

  findOne(id: string) {
    return this.prisma.problem.findUnique({
      where: { id },
      include: { testCases: true },
    });
  }

  async findSolvedByUser(userId: string) {
    const submissions = await this.prisma.submission.findMany({
      where: {
        userId,
        status: 'ACCEPTED'
      },
      select: { problemId: true }
    });
    return Array.from(new Set(submissions.map(s => s.problemId)));
  }
}
