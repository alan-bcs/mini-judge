import { PrismaService } from '../prisma/prisma.service';
import { CreateSubmissionDto } from './dto/create-submission.dto';
import { Queue } from 'bullmq';
export declare class SubmissionsService {
    private prisma;
    private judgeQueue;
    constructor(prisma: PrismaService, judgeQueue: Queue);
    create(data: CreateSubmissionDto): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        userId: string;
        problemId: string;
        code: string;
        language: import("@prisma/client").$Enums.Language;
        status: import("@prisma/client").$Enums.SubmissionStatus;
        executionTimeMs: number | null;
        executionMemoryMb: number | null;
        testResults: import("@prisma/client/runtime/client").JsonValue | null;
    }>;
    findOne(id: string): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        userId: string;
        problemId: string;
        code: string;
        language: import("@prisma/client").$Enums.Language;
        status: import("@prisma/client").$Enums.SubmissionStatus;
        executionTimeMs: number | null;
        executionMemoryMb: number | null;
        testResults: import("@prisma/client/runtime/client").JsonValue | null;
    } | null>;
    findLatest(problemId: string, userId: string): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        userId: string;
        problemId: string;
        code: string;
        language: import("@prisma/client").$Enums.Language;
        status: import("@prisma/client").$Enums.SubmissionStatus;
        executionTimeMs: number | null;
        executionMemoryMb: number | null;
        testResults: import("@prisma/client/runtime/client").JsonValue | null;
    } | null>;
}
