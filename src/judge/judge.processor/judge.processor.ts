import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Job } from 'bullmq';
import { PrismaService } from '../../prisma/prisma.service';
import { DockerRunnerService } from '../docker-runner/docker-runner.service';

@Processor('judge_queue')
export class JudgeProcessor extends WorkerHost {
  constructor(
    private readonly prisma: PrismaService,
    private readonly dockerRunner: DockerRunnerService,
  ) {
    super();
  }

  async process(job: Job<{ submissionId: string }, any, string>): Promise<any> {
    const { submissionId } = job.data;

    const submission = await this.prisma.submission.findUnique({
      where: { id: submissionId },
      include: { problem: true },
    });

    if (!submission) return;

    const testCases = await this.prisma.testCase.findMany({
      where: { problemId: submission.problemId },
    });

    if (testCases.length === 0) {
      await this.prisma.submission.update({
        where: { id: submissionId },
        data: { status: 'RUNTIME_ERROR', executionTimeMs: 0 },
      });
      return;
    }

    let finalStatus = 'ACCEPTED';
    let maxExecutionTime = 0;

    for (const testCase of testCases) {
      const result = await this.dockerRunner.runPython(
        submission.code,
        testCase.input || '',
        submission.problem.timeLimitMs,
        submission.problem.memoryLimitMb,
      );

      if (result.executionTimeMs > maxExecutionTime) {
        maxExecutionTime = result.executionTimeMs;
      }

      if (result.error === 'Time Limit Exceeded') {
        finalStatus = 'TLE';
        break;
      }

      if (result.error) {
        finalStatus = 'RUNTIME_ERROR';
        break;
      }

      if (result.output?.trim() !== testCase.expectedOutput.trim()) {
        finalStatus = 'WRONG_ANSWER';
        break;
      }
    }

    await this.prisma.submission.update({
      where: { id: submissionId },
      data: { status: finalStatus as any, executionTimeMs: maxExecutionTime },
    });
  }
}
