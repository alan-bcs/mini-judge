import { Language } from '@prisma/client';

export class CreateSubmissionDto {
  userId: string;
  problemId: string;
  code: string;
  language: Language;
}
