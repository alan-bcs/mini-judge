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
    const testResults: any[] = [];

    for (let i = 0; i < testCases.length; i++) {
      const testCase = testCases[i];
      const result = await this.dockerRunner.runCode(
        submission.language,
        submission.code,
        testCase.input || '',
        submission.problem.timeLimitMs,
        submission.problem.memoryLimitMb,
      );

      if (result.executionTimeMs > maxExecutionTime) {
        maxExecutionTime = result.executionTimeMs;
      }

      let testStatus = 'ACCEPTED';

      if (result.error === 'Time Limit Exceeded') {
        testStatus = 'TLE';
      } else if (result.error) {
        testStatus = 'RUNTIME_ERROR';
      } else if (result.output?.trim() !== testCase.expectedOutput.trim()) {
        testStatus = 'WRONG_ANSWER';
      }

      testResults.push({
        testCaseId: testCase.id,
        index: i + 1,
        status: testStatus,
        timeMs: result.executionTimeMs,
        isSample: testCase.isSample,
      });

      if (testStatus !== 'ACCEPTED' && finalStatus === 'ACCEPTED') {
        finalStatus = testStatus;
      }
    }

    await this.prisma.submission.update({
      where: { id: submissionId },
      data: { status: finalStatus as any, executionTimeMs: maxExecutionTime, testResults: testResults as any },
    });
  }
}
