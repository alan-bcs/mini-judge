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
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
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
exports.DockerRunnerService = void 0;
const common_1 = require("@nestjs/common");
const child_process_1 = require("child_process");
const crypto = __importStar(require("crypto"));
let DockerRunnerService = class DockerRunnerService {
    async runCode(language, code, input, timeLimitMs, memoryLimitMb) {
        const start = Date.now();
        const containerName = `judge-${crypto.randomUUID()}`;
        let image = '';
        let cmd = [];
        if (language === 'PYTHON') {
            image = 'python:3.9-alpine';
            cmd = ['python', '-u', '-c', code];
        }
        else if (language === 'CPP') {
            image = 'gcc:latest';
            const b64Code = Buffer.from(code).toString('base64');
            cmd = ['sh', '-c', `echo "${b64Code}" | base64 -d > main.cpp && g++ -O2 main.cpp -o main && ./main`];
        }
        else if (language === 'HASKELL') {
            image = 'haskell:latest';
            const b64Code = Buffer.from(code).toString('base64');
            cmd = ['sh', '-c', `echo "${b64Code}" | base64 -d > main.hs && runhaskell main.hs`];
        }
        else {
            return { error: 'Unsupported language', executionTimeMs: 0 };
        }
        return new Promise((resolve) => {
            let output = '';
            let errorOutput = '';
            let timeoutError = false;
            const p = (0, child_process_1.spawn)('docker', [
                'run',
                '-i',
                '--rm',
                '--name', containerName,
                '--memory', `${memoryLimitMb}m`,
                '--network', 'none',
                image,
                ...cmd
            ]);
            p.stdout.on('data', (d) => output += d.toString('utf8'));
            p.stderr.on('data', (d) => errorOutput += d.toString('utf8'));
            if (input) {
                p.stdin.write(input + '\n');
            }
            p.stdin.end();
            const timeoutTimer = setTimeout(() => {
                timeoutError = true;
                try {
                    (0, child_process_1.execSync)(`docker rm -f ${containerName}`, { stdio: 'ignore' });
                }
                catch (e) { }
            }, timeLimitMs);
            p.on('close', (codeStatus) => {
                clearTimeout(timeoutTimer);
                const executionTimeMs = Date.now() - start;
                if (timeoutError) {
                    resolve({ error: 'Time Limit Exceeded', executionTimeMs });
                    return;
                }
                if (codeStatus !== 0) {
                    resolve({ error: errorOutput || 'Runtime Error', executionTimeMs });
                    return;
                }
                resolve({ output, executionTimeMs });
            });
            p.on('error', (err) => {
                clearTimeout(timeoutTimer);
                resolve({ error: err.message, executionTimeMs: Date.now() - start });
            });
        });
    }
};
exports.DockerRunnerService = DockerRunnerService;
exports.DockerRunnerService = DockerRunnerService = __decorate([
    (0, common_1.Injectable)()
], DockerRunnerService);
//# sourceMappingURL=docker-runner.service.js.map