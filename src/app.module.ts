import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PrismaModule } from './prisma/prisma.module';
import { ProblemsModule } from './problems/problems.module';
import { SubmissionsModule } from './submissions/submissions.module';
import { BullModule } from '@nestjs/bullmq';
import { JudgeModule } from './judge/judge.module';

@Module({
  imports: [
    PrismaModule,
    ProblemsModule,
    SubmissionsModule,
    BullModule.forRoot({
      connection: {
        host: process.env.REDIS_HOST || 'localhost',
        port: parseInt(process.env.REDIS_PORT || '6379', 10),
      },
    }),
    JudgeModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
