export declare class DockerRunnerService {
    runCode(language: string, code: string, input: string, timeLimitMs: number, memoryLimitMb: number): Promise<{
        output?: string;
        error?: string;
        executionTimeMs: number;
    }>;
}
