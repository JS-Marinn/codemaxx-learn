import { spawn } from 'node:child_process';

const isWin = process.platform === 'win32';

function startProc(name, command, args) {
  const proc = spawn(command, args, {
    stdio: 'inherit',
    shell: isWin,
    env: process.env,
  });
  proc.on('exit', (code) => {
    if (code && code !== 0) {
      console.error(`[${name}] exited with code ${code}`);
    }
  });
  return proc;
}

const api = startProc('api', 'node', ['server/index.mjs']);
const web = startProc('web', 'npx', ['vite', '--port', '5173', '--strictPort']);

const cleanup = () => {
  api.kill('SIGTERM');
  web.kill('SIGTERM');
  process.exit(0);
};

process.on('SIGINT', cleanup);
process.on('SIGTERM', cleanup);
