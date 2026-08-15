import { Test, TestingModule } from '@nestjs/testing';
import { SubmissionsService } from './submissions.service';
import { PrismaService } from '../prisma/prisma.service';
import { getQueueToken } from '@nestjs/bullmq';

const mockPrismaService = {
  submission: {
    create: jest.fn(),
    findUnique: jest.fn(),
  },
};

const mockQueue = {
  add: jest.fn(),
};

describe('SubmissionsService', () => {
  let service: SubmissionsService;
  let prisma: PrismaService;
  let queue: any;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        SubmissionsService,
        { provide: PrismaService, useValue: mockPrismaService },
        { provide: getQueueToken('judge_queue'), useValue: mockQueue },
      ],
    }).compile();

    service = module.get<SubmissionsService>(SubmissionsService);
    prisma = module.get<PrismaService>(PrismaService);
    queue = module.get(getQueueToken('judge_queue'));
  });

  it('deve ser definido', () => {
    expect(service).toBeDefined();
  });

  it('deve criar uma submissão PENDING e enfileirar um job', async () => {
    const createSubmissionDto = {
      userId: 'user1',
      problemId: 'prob1',
      code: 'print("Hello")',
      language: 'PYTHON' as any,
    };

    mockPrismaService.submission.create.mockResolvedValue({
      id: 'sub1',
      ...createSubmissionDto,
      status: 'PENDING',
    });

    const result = await service.create(createSubmissionDto);

    expect(result.id).toEqual('sub1');
    expect(prisma.submission.create).toHaveBeenCalledWith({
      data: { ...createSubmissionDto, status: 'PENDING' },
    });
    expect(queue.add).toHaveBeenCalledWith('evaluate', { submissionId: 'sub1' });
  });

  it('deve buscar uma submissão pelo id', async () => {
    mockPrismaService.submission.findUnique.mockResolvedValue({ id: 'sub1', status: 'PENDING' });
    
    const result = await service.findOne('sub1');
    expect(result).toEqual({ id: 'sub1', status: 'PENDING' });
    expect(prisma.submission.findUnique).toHaveBeenCalledWith({ where: { id: 'sub1' } });
  });
});
