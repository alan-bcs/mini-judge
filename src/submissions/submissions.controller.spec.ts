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
            findOne: jest.fn(),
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

  it('deve retornar a submissão ao buscar por id', async () => {
    const mockSubmission = { id: 'sub1', status: 'PENDING' };
    jest.spyOn(service, 'findOne').mockResolvedValue(mockSubmission as any);
    
    expect(await controller.findOne('sub1')).toEqual(mockSubmission);
    expect(service.findOne).toHaveBeenCalledWith('sub1');
  });

  it('deve lançar NotFoundException se submissão não existir', async () => {
    jest.spyOn(service, 'findOne').mockResolvedValue(null);
    await expect(controller.findOne('sub1')).rejects.toThrow('Submission with id sub1 not found');
  });
});
