const { spawn } = require('node:child_process');
const electron = require('electron');

const child = spawn(electron, ['.'], {
  stdio: 'inherit',
  env: {
    ...process.env,
    ELECTRON_RENDERER_URL: 'http://127.0.0.1:5173',
  },
});

child.on('close', (code) => {
  process.exit(code ?? 0);
});
