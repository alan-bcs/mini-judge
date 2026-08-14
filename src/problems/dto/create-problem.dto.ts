import { Difficulty } from '@prisma/client';

export class CreateProblemDto {
  title: string;
  description: string;
  difficulty: Difficulty;
  timeLimitMs: number;
  memoryLimitMb: number;
}
