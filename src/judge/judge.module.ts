import { Module } from '@nestjs/common';
import { DockerRunnerService } from './docker-runner/docker-runner.service';
import { JudgeProcessor } from './judge.processor/judge.processor';

@Module({
  providers: [DockerRunnerService, JudgeProcessor],
})
export class JudgeModule {}
