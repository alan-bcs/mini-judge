import { Test, TestingModule } from '@nestjs/testing';
import { SubmissionsController } from './submissions.controller';
import { SubmissionsService } from './submissions.service';

describe('SubmissionsController', () => {
  let controller: SubmissionsController;
  let service: SubmissionsService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [SubmissionsController],
      providers: [
        {
          provide: SubmissionsService,
          useValue: {
            create: jest.fn().mockResolvedValue({ id: 'sub1', status: 'PENDING' }),
          },
        },
      ],
    }).compile();

    controller = module.get<SubmissionsController>(SubmissionsController);
    service = module.get<SubmissionsService>(SubmissionsService);
  });

  it('deve retornar 202 Accepted ao criar submissão (simulado pelo HttpCode no controller)', async () => {
    const dto = { userId: '1', problemId: '1', code: 'print()', language: 'PYTHON' as any };
    expect(await controller.create(dto)).toEqual({ id: 'sub1', status: 'PENDING' });
    expect(service.create).toHaveBeenCalledWith(dto);
  });
});
