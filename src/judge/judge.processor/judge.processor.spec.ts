import { Test, TestingModule } from '@nestjs/testing';
import { JudgeProcessor } from './judge.processor';
import { PrismaService } from '../../prisma/prisma.service';
import { DockerRunnerService } from '../docker-runner/docker-runner.service';

const mockPrismaService = {
  submission: {
    findUnique: jest.fn(),
    update: jest.fn(),
  },
  testCase: {
    findMany: jest.fn(),
  },
};

const mockDockerRunnerService = {
  runPython: jest.fn(),
};

describe('JudgeProcessor', () => {
  let processor: JudgeProcessor;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        JudgeProcessor,
        { provide: PrismaService, useValue: mockPrismaService },
        { provide: DockerRunnerService, useValue: mockDockerRunnerService },
      ],
    }).compile();

    processor = module.get<JudgeProcessor>(JudgeProcessor);
  });

  it('deve ser definido', () => {
    expect(processor).toBeDefined();
  });

  it('deve julgar uma submissão e setar como ACCEPTED', async () => {
    mockPrismaService.submission.findUnique.mockResolvedValue({
      id: 'sub1',
      problemId: 'prob1',
      code: 'print("hello")',
      language: 'PYTHON',
      problem: { timeLimitMs: 1000, memoryLimitMb: 128 },
    });

    mockPrismaService.testCase.findMany.mockResolvedValue([
      { id: 'tc1', input: 'in', expectedOutput: 'hello\n' },
    ]);

    mockDockerRunnerService.runPython.mockResolvedValue({
      output: 'hello\n',
      executionTimeMs: 100,
    });

    await processor.process({ data: { submissionId: 'sub1' } } as any);

    expect(mockPrismaService.submission.update).toHaveBeenCalledWith({
      where: { id: 'sub1' },
      data: { status: 'ACCEPTED', executionTimeMs: 100 },
    });
  });

  it('deve julgar uma submissão e setar como WRONG_ANSWER', async () => {
    mockDockerRunnerService.runPython.mockResolvedValue({
      output: 'wrong\n',
      executionTimeMs: 100,
    });

    await processor.process({ data: { submissionId: 'sub1' } } as any);

    expect(mockPrismaService.submission.update).toHaveBeenCalledWith({
      where: { id: 'sub1' },
      data: { status: 'WRONG_ANSWER', executionTimeMs: 100 },
    });
  });
});
