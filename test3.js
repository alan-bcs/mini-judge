const { spawn } = require('child_process');

const code = `
n = int(input())
soma1 = (n * (n + 1)) // 2
valores = list(map(int, input().split()))
soma2 = sum(valores)
print(soma1 - soma2)
`.trim();
const input = '5\n2 3 1 5\n';

const p = spawn('docker', ['run', '-i', '--rm', 'python:3.9-alpine', 'python', '-u', '-c', code]);

let stdout = '';
let stderr = '';

p.stdout.on('data', d => stdout += d.toString());
p.stderr.on('data', d => stderr += d.toString());

p.stdin.write(input);
p.stdin.end();

p.on('close', code => {
  console.log('EXIT:', code);
  console.log('STDOUT:', JSON.stringify(stdout));
  console.log('STDERR:', JSON.stringify(stderr));
});
