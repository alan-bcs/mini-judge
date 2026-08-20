import { Difficulty } from '@prisma/client';
export declare class CreateProblemDto {
    title: string;
    description: string;
    difficulty: Difficulty;
    timeLimitMs: number;
    memoryLimitMb: number;
}
