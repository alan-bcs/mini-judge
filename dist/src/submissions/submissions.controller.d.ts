import { SubmissionsService } from './submissions.service';
import { CreateSubmissionDto } from './dto/create-submission.dto';
export declare class SubmissionsController {
    private readonly submissionsService;
    constructor(submissionsService: SubmissionsService);
    create(createSubmissionDto: CreateSubmissionDto): Promise<{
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
    }>;
}
