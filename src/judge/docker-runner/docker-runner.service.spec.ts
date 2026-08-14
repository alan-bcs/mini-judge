import { Test, TestingModule } from '@nestjs/testing';
import { DockerRunnerService } from './docker-runner.service';

jest.mock('dockerode', () => {
  return jest.fn().mockImplementation(() => {
    return {
      createContainer: jest.fn().mockResolvedValue({
        attach: jest.fn().mockResolvedValue({
          write: jest.fn(),
          end: jest.fn(),
          on: jest.fn(),
        }),
        modem: {
          demuxStream: jest.fn(),
        },
        start: jest.fn().mockResolvedValue(undefined),
        wait: jest.fn().mockResolvedValue({ StatusCode: 0 }),
        remove: jest.fn().mockResolvedValue(undefined),
        kill: jest.fn().mockResolvedValue(undefined),
      }),
    };
  });
});

describe('DockerRunnerService', () => {
  let service: DockerRunnerService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [DockerRunnerService],
    }).compile();

    service = module.get<DockerRunnerService>(DockerRunnerService);
  });

  it('deve ser definido', () => {
    expect(service).toBeDefined();
  });

  it('deve executar o código python e retornar a saída (mockada)', async () => {
    const result = await service.runPython('print("Hello")', 'input', 1000, 128);
    expect(result.executionTimeMs).toBeGreaterThanOrEqual(0);
    expect(result.error).toBeUndefined();
  });
});
