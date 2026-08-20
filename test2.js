const Docker = require('dockerode');
const stream = require('stream');

const docker = new Docker();

async function run() {
  const code = `
n = int(input())
soma1 = (n * (n + 1)) // 2
valores = list(map(int, input().split()))
soma2 = sum(valores)
print(soma1 - soma2)
`;
  const input = '5\n2 3 1 5';

  const b64Code = Buffer.from(code).toString('base64');
  
  const container = await docker.createContainer({
    Image: 'python:3.9-alpine',
    Cmd: ['sh', '-c', `echo "${b64Code}" | base64 -d > script.py && python script.py`],
    OpenStdin: true,
    StdinOnce: true,
  });

  const attachStream = await container.attach({ stream: true, stdin: true, stdout: true, stderr: true });

  let output = '';
  let errorOutput = '';

  const stdoutStream = new stream.PassThrough();
  const stderrStream = new stream.PassThrough();

  stdoutStream.on('data', chunk => { output += chunk.toString('utf8'); });
  stderrStream.on('data', chunk => { errorOutput += chunk.toString('utf8'); });

  container.modem.demuxStream(attachStream, stdoutStream, stderrStream);

  await container.start();

  // Write input after start
  attachStream.write(input + '\n');
  attachStream.end();

  const waitData = await container.wait();

  // Wait for streams to flush
  await new Promise(r => setTimeout(r, 200));

  console.log('StatusCode:', waitData.StatusCode);
  console.log('STDOUT:', JSON.stringify(output));
  console.log('STDERR:', JSON.stringify(errorOutput));

  await container.remove();
}

run().catch(console.error);
