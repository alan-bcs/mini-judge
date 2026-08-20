const Docker = require('dockerode');
const stream = require('stream');

const docker = new Docker();

async function run() {
  const code = 'import sys; print("INPUT:", repr(sys.stdin.read()))';
  const input = '5\n2 3 1 5';

  const container = await docker.createContainer({
    Image: 'python:3.9-alpine',
    Cmd: ['python', '-u', '-c', code],
    OpenStdin: true,
    StdinOnce: true,
  });

  const stdoutStream = new stream.PassThrough();
  const stderrStream = new stream.PassThrough();
  let output = '';
  let errorOutput = '';

  const outputPromise = new Promise((resolve) => {
    let streamsDone = 0;
    const checkDone = () => { if (++streamsDone === 2) resolve(); };
    stdoutStream.on('data', (chunk) => (output += chunk.toString('utf8')));
    stdoutStream.on('end', checkDone);
    stderrStream.on('data', (chunk) => (errorOutput += chunk.toString('utf8')));
    stderrStream.on('end', checkDone);
  });

  const attachStream = await container.attach({ stream: true, stdin: true, stdout: true, stderr: true });

  attachStream.on('data', chunk => console.log('RAW CHUNK:', chunk.toString('utf8')));

  container.modem.demuxStream(attachStream, stdoutStream, stderrStream);

  await container.start();
  
  await new Promise(r => setTimeout(r, 100));
  attachStream.write(input + '\n');
  attachStream.end();
  const waitData = await container.wait();

  stdoutStream.end();
  stderrStream.end();
  await outputPromise;

  // Print raw stream
  console.log('StatusCode:', waitData.StatusCode);
  console.log('STDOUT:', JSON.stringify(output));
  console.log('STDERR:', JSON.stringify(errorOutput));
  
  await container.remove();
}

run().catch(console.error);
