import { spawn } from 'node:child_process';
const api = spawn(process.execPath, ['--watch', 'server/server.mjs'], { stdio: 'inherit', env: { ...process.env, PORT: process.env.STUDIO_API_PORT || '4173' } });
const vite = spawn(process.execPath, ['node_modules/vite/bin/vite.js'], { stdio: 'inherit' });
const stop = () => { api.kill(); vite.kill(); };
process.on('SIGINT', stop); process.on('SIGTERM', stop);
api.on('exit', () => vite.kill()); vite.on('exit', () => api.kill());
