import { PrismaService } from '../prisma/prisma.service';
import { CreateProblemDto } from './dto/create-problem.dto';
export declare class ProblemsService {
    private prisma;
    constructor(prisma: PrismaService);
    create(createProblemDto: CreateProblemDto): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        title: string;
        description: string;
        difficulty: import("@prisma/client").$Enums.Difficulty;
        timeLimitMs: number;
        memoryLimitMb: number;
    }>;
    findAll(): import("@prisma/client").Prisma.PrismaPromise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        title: string;
        description: string;
        difficulty: import("@prisma/client").$Enums.Difficulty;
        timeLimitMs: number;
        memoryLimitMb: number;
    }[]>;
    findOne(id: string): import("@prisma/client").Prisma.Prisma__ProblemClient<({
        testCases: {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            input: string;
            expectedOutput: string;
            isSample: boolean;
            problemId: string;
        }[];
    } & {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        title: string;
        description: string;
        difficulty: import("@prisma/client").$Enums.Difficulty;
        timeLimitMs: number;
        memoryLimitMb: number;
    }) | null, null, import("@prisma/client/runtime/client").DefaultArgs, import("@prisma/client").Prisma.PrismaClientOptions>;
    findSolvedByUser(userId: string): Promise<string[]>;
}
