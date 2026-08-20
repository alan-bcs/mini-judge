import { WorkerHost } from '@nestjs/bullmq';
import { Job } from 'bullmq';
import { PrismaService } from '../../prisma/prisma.service';
import { DockerRunnerService } from '../docker-runner/docker-runner.service';
export declare class JudgeProcessor extends WorkerHost {
    private readonly prisma;
    private readonly dockerRunner;
    constructor(prisma: PrismaService, dockerRunner: DockerRunnerService);
    process(job: Job<{
        submissionId: string;
    }, any, string>): Promise<any>;
}
