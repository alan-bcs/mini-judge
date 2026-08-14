import { Test, TestingModule } from '@nestjs/testing';
import { ProblemsController } from './problems.controller';
import { ProblemsService } from './problems.service';

describe('ProblemsController', () => {
  let controller: ProblemsController;
  let service: ProblemsService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [ProblemsController],
      providers: [
        {
          provide: ProblemsService,
          useValue: {
            create: jest.fn().mockResolvedValue({ id: '1', title: 'Test' }),
            findAll: jest.fn().mockResolvedValue([{ id: '1', title: 'Test' }]),
          },
        },
      ],
    }).compile();

    controller = module.get<ProblemsController>(ProblemsController);
    service = module.get<ProblemsService>(ProblemsService);
  });

  it('deve criar um problema e retornar 201', async () => {
    const dto = { title: 'Test', description: 'Test', difficulty: 'EASY' as any, timeLimitMs: 1000, memoryLimitMb: 128 };
    expect(await controller.create(dto)).toEqual({ id: '1', title: 'Test' });
    expect(service.create).toHaveBeenCalledWith(dto);
  });

  it('deve listar problemas', async () => {
    expect(await controller.findAll()).toEqual([{ id: '1', title: 'Test' }]);
    expect(service.findAll).toHaveBeenCalled();
  });
});
