import { Injectable } from '@nestjs/common';
import Docker from 'dockerode';
import * as stream from 'stream';

@Injectable()
export class DockerRunnerService {
  private docker: Docker;

  constructor() {
    this.docker = new Docker();
  }

  async runPython(code: string, input: string, timeLimitMs: number, memoryLimitMb: number): Promise<{ output?: string; error?: string; executionTimeMs: number }> {
    const start = Date.now();
    let output = '';
    let errorOutput = '';

    const stdoutStream = new stream.PassThrough();
    const stderrStream = new stream.PassThrough();
    
    stdoutStream.on('data', (chunk) => (output += chunk.toString('utf8')));
    stderrStream.on('data', (chunk) => (errorOutput += chunk.toString('utf8')));

    try {
      const container = await this.docker.createContainer({
        Image: 'python:3.9-alpine',
        Cmd: ['python', '-c', code],
        OpenStdin: true,
        StdinOnce: true,
        HostConfig: {
          Memory: memoryLimitMb * 1024 * 1024,
          NetworkMode: 'none',
        },
      });

      const attachStream = await container.attach({ stream: true, stdin: true, stdout: true, stderr: true });
      if (input) {
        attachStream.write(input + '\n');
      }
      attachStream.end();

      container.modem.demuxStream(attachStream, stdoutStream, stderrStream);

      await container.start();

      let timeoutError = false;
      const timeoutTimer = setTimeout(async () => {
        timeoutError = true;
        try {
          await container.kill();
        } catch (e) {}
      }, timeLimitMs);

      const waitData = await container.wait();
      clearTimeout(timeoutTimer);

      const executionTimeMs = Date.now() - start;
      await container.remove();

      if (timeoutError) {
        return { error: 'Time Limit Exceeded', executionTimeMs };
      }

      if (waitData.StatusCode !== 0) {
        return { error: errorOutput || 'Runtime Error', executionTimeMs };
      }

      return { output, executionTimeMs };
    } catch (err) {
      return { error: err.message, executionTimeMs: Date.now() - start };
    }
  }
}
