"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.JudgeProcessor = void 0;
const bullmq_1 = require("@nestjs/bullmq");
const prisma_service_1 = require("../../prisma/prisma.service");
const docker_runner_service_1 = require("../docker-runner/docker-runner.service");
let JudgeProcessor = class JudgeProcessor extends bullmq_1.WorkerHost {
    prisma;
    dockerRunner;
    constructor(prisma, dockerRunner) {
        super();
        this.prisma = prisma;
        this.dockerRunner = dockerRunner;
    }
    async process(job) {
        const { submissionId } = job.data;
        const submission = await this.prisma.submission.findUnique({
            where: { id: submissionId },
            include: { problem: true },
        });
        if (!submission)
            return;
        const testCases = await this.prisma.testCase.findMany({
            where: { problemId: submission.problemId },
        });
        if (testCases.length === 0) {
            await this.prisma.submission.update({
                where: { id: submissionId },
                data: { status: 'RUNTIME_ERROR', executionTimeMs: 0 },
            });
            return;
        }
        let finalStatus = 'ACCEPTED';
        let maxExecutionTime = 0;
        const testResults = [];
        for (let i = 0; i < testCases.length; i++) {
            const testCase = testCases[i];
            const result = await this.dockerRunner.runCode(submission.language, submission.code, testCase.input || '', submission.problem.timeLimitMs, submission.problem.memoryLimitMb);
            if (result.executionTimeMs > maxExecutionTime) {
                maxExecutionTime = result.executionTimeMs;
            }
            let testStatus = 'ACCEPTED';
            if (result.error === 'Time Limit Exceeded') {
                testStatus = 'TLE';
            }
            else if (result.error) {
                testStatus = 'RUNTIME_ERROR';
            }
            else if (result.output?.trim() !== testCase.expectedOutput.trim()) {
                testStatus = 'WRONG_ANSWER';
            }
            testResults.push({
                testCaseId: testCase.id,
                index: i + 1,
                status: testStatus,
                timeMs: result.executionTimeMs,
                isSample: testCase.isSample,
            });
            if (testStatus !== 'ACCEPTED' && finalStatus === 'ACCEPTED') {
                finalStatus = testStatus;
            }
        }
        await this.prisma.submission.update({
            where: { id: submissionId },
            data: { status: finalStatus, executionTimeMs: maxExecutionTime, testResults: testResults },
        });
    }
};
exports.JudgeProcessor = JudgeProcessor;
exports.JudgeProcessor = JudgeProcessor = __decorate([
    (0, bullmq_1.Processor)('judge_queue'),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        docker_runner_service_1.DockerRunnerService])
], JudgeProcessor);
//# sourceMappingURL=judge.processor.js.map