import { PrismaClient } from '@prisma/client';
import { Pool } from 'pg';
import { PrismaPg } from '@prisma/adapter-pg';
import * as dotenv from 'dotenv';

dotenv.config();

const connectionString = process.env.DATABASE_URL;
const pool = new Pool({ connectionString });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function main() {
  // Garantir que o usuário demo usado pelo Frontend exista
  const user = await prisma.user.upsert({
    where: { email: 'alan@test.com' },
    update: {},
    create: {
      id: 'demo-user-id',
      email: 'alan@test.com',
      name: 'Alan Test',
      passwordHash: 'dummy'
    }
  });

  console.log('User guaranteed:', user.id);

  // Criar Problema 1: Weird Algorithm
  const prob1 = await prisma.problem.create({
    data: {
      title: 'Weird Algorithm',
      description: 'Consider an algorithm that takes as input a positive integer n. If n is even, the algorithm divides it by two, and if n is odd, the algorithm multiplies it by three and adds one. The algorithm repeats this, until n is one.\n\nSimulate the execution of the algorithm for a given value of n.',
      difficulty: 'EASY',
      timeLimitMs: 1000,
      memoryLimitMb: 512,
      testCases: {
        create: [
          { input: '3', expectedOutput: '3 10 5 16 8 4 2 1\n', isSample: true }
        ]
      }
    }
  });

  // Criar Problema 2: Missing Number
  const prob2 = await prisma.problem.create({
    data: {
      title: 'Missing Number',
      description: 'You are given all numbers between 1,2,...,n except one. Your task is to find the missing number.\n\nThe first input line contains an integer n. The second line contains n-1 numbers.',
      difficulty: 'EASY',
      timeLimitMs: 1000,
      memoryLimitMb: 512,
      testCases: {
        create: [
          { input: '5\n2 3 1 5', expectedOutput: '4\n', isSample: true }
        ]
      }
    }
  });

  // Criar Problema 3: Repetitions
  const prob3 = await prisma.problem.create({
    data: {
      title: 'Repetitions',
      description: 'You are given a DNA sequence: a string consisting of characters A, C, G, and T. Your task is to find the longest repetition in the sequence. This is a maximum-length substring containing only one type of character.',
      difficulty: 'EASY',
      timeLimitMs: 1000,
      memoryLimitMb: 512,
      testCases: {
        create: [
          { input: 'ATTCGGGA', expectedOutput: '3\n', isSample: true }
        ]
      }
    }
  });

  console.log('Problemas CSES clássicos adicionados!');
}

main()
  .catch(e => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
