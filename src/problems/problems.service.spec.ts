import { Test, TestingModule } from '@nestjs/testing';
import { ProblemsService } from './problems.service';
import { PrismaService } from '../prisma/prisma.service';

const mockPrismaService = {
  problem: {
    create: jest.fn(),
    findMany: jest.fn(),
  },
};

describe('ProblemsService', () => {
  let service: ProblemsService;
  let prisma: PrismaService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ProblemsService,
        { provide: PrismaService, useValue: mockPrismaService },
      ],
    }).compile();

    service = module.get<ProblemsService>(ProblemsService);
    prisma = module.get<PrismaService>(PrismaService);
  });

  it('deve ser definido', () => {
    expect(service).toBeDefined();
  });

  it('deve criar um problema', async () => {
    const createProblemDto = {
      title: 'Two Sum',
      description: 'Find two numbers that add up to target',
      difficulty: 'EASY' as any,
      timeLimitMs: 1000,
      memoryLimitMb: 256,
    };

    mockPrismaService.problem.create.mockResolvedValue({
      id: '1',
      ...createProblemDto,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    const result = await service.create(createProblemDto);
    expect(result.id).toBeDefined();
    expect(result.title).toEqual('Two Sum');
    expect(prisma.problem.create).toHaveBeenCalledWith({ data: createProblemDto });
  });

  it('deve listar os problemas', async () => {
    mockPrismaService.problem.findMany.mockResolvedValue([{ id: '1', title: 'Two Sum' }]);
    
    const result = await service.findAll();
    expect(result).toHaveLength(1);
    expect(result[0].title).toEqual('Two Sum');
    expect(prisma.problem.findMany).toHaveBeenCalled();
  });
});
