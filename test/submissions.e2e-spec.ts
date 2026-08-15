import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from './../src/app.module';
import { PrismaService } from './../src/prisma/prisma.service';

describe('Submissions (e2e)', () => {
  let app: INestApplication<App>;
  let prisma: PrismaService;
  let userId: string;
  let problemId: string;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();

    prisma = app.get<PrismaService>(PrismaService);

    const user = await prisma.user.create({
      data: { name: 'Test User', email: 'test-e2e@example.com', passwordHash: 'hash' }
    });
    userId = user.id;

    const problem = await prisma.problem.create({
      data: { title: 'Test Problem', description: 'Test', difficulty: 'EASY', timeLimitMs: 1000, memoryLimitMb: 128 }
    });
    problemId = problem.id;
  });

  afterAll(async () => {
    await prisma.submission.deleteMany({});
    await prisma.problem.deleteMany({});
    await prisma.user.deleteMany({});
    await app.close();
  });

  let submissionId: string;

  it('/submissions (POST)', () => {
    return request(app.getHttpServer())
      .post('/submissions')
      .send({
        userId,
        problemId,
        code: 'print("Hello")',
        language: 'PYTHON'
      })
      .expect(202)
      .expect((res) => {
        expect(res.body.status).toBe('PENDING');
        expect(res.body.id).toBeDefined();
        submissionId = res.body.id;
      });
  });

  it('/submissions/:id (GET)', () => {
    return request(app.getHttpServer())
      .get(`/submissions/${submissionId}`)
      .expect(200)
      .expect((res) => {
        expect(res.body.id).toBe(submissionId);
        expect(res.body.status).toBeDefined(); // Might be PENDING or ACCEPTED depending on worker speed
      });
  });

  it('/submissions/:id (GET) - not found', () => {
    return request(app.getHttpServer())
      .get('/submissions/invalid-id')
      .expect(404);
  });
});
