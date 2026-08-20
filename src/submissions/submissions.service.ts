import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateSubmissionDto } from './dto/create-submission.dto';
import { InjectQueue } from '@nestjs/bullmq';
import { Queue } from 'bullmq';

@Injectable()
export class SubmissionsService {
  constructor(
    private prisma: PrismaService,
    @InjectQueue('judge_queue') private judgeQueue: Queue,
  ) {}

  async create(data: CreateSubmissionDto) {
    const submission = await this.prisma.submission.create({
      data: {
        ...data,
        status: 'PENDING',
      },
    });

    await this.judgeQueue.add('evaluate', {
      submissionId: submission.id,
    });

    return submission;
  }

  async findOne(id: string) {
    return this.prisma.submission.findUnique({
      where: { id },
    });
  }

  async findLatest(problemId: string, userId: string) {
    return this.prisma.submission.findFirst({
      where: { problemId, userId },
      orderBy: { createdAt: 'desc' },
    });
  }
}
