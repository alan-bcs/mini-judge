import { Injectable } from '@nestjs/common';
import { spawn, execSync } from 'child_process';
import * as crypto from 'crypto';

@Injectable()
export class DockerRunnerService {
  async runCode(language: string, code: string, input: string, timeLimitMs: number, memoryLimitMb: number): Promise<{ output?: string; error?: string; executionTimeMs: number }> {
    const start = Date.now();
    const containerName = `judge-${crypto.randomUUID()}`;

    let image = '';
    let cmd: string[] = [];

    if (language === 'PYTHON') {
      image = 'python:3.9-alpine';
      cmd = ['python', '-u', '-c', code];
    } else if (language === 'CPP') {
      image = 'gcc:latest';
      const b64Code = Buffer.from(code).toString('base64');
      cmd = ['sh', '-c', `echo "${b64Code}" | base64 -d > main.cpp && g++ -O2 main.cpp -o main && ./main`];
    } else if (language === 'HASKELL') {
      image = 'haskell:latest';
      const b64Code = Buffer.from(code).toString('base64');
      cmd = ['sh', '-c', `echo "${b64Code}" | base64 -d > main.hs && runhaskell main.hs`];
    } else {
      return { error: 'Unsupported language', executionTimeMs: 0 };
    }

    return new Promise((resolve) => {
      let output = '';
      let errorOutput = '';
      let timeoutError = false;

      const p = spawn('docker', [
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
          execSync(`docker rm -f ${containerName}`, { stdio: 'ignore' });
        } catch (e) {}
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
}
