"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
const client_1 = require("@prisma/client");
const pg_1 = require("pg");
const adapter_pg_1 = require("@prisma/adapter-pg");
const dotenv = __importStar(require("dotenv"));
dotenv.config();
const connectionString = process.env.DATABASE_URL;
const pool = new pg_1.Pool({ connectionString });
const adapter = new adapter_pg_1.PrismaPg(pool);
const prisma = new client_1.PrismaClient({ adapter });
async function main() {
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
//# sourceMappingURL=seed.js.map