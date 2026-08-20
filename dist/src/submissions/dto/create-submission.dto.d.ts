import { Language } from '@prisma/client';
export declare class CreateSubmissionDto {
    userId: string;
    problemId: string;
    code: string;
    language: Language;
}
