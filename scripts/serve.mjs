#!/usr/bin/env node
// Respawning supervisor — keeps server.js alive on :3000 through crashes.
// Stops only on clean exit (Ctrl+C / code 0).
import { spawn } from 'node:child_process';

let restarts = 0;
let last = 0;

function run() {
  const child = spawn(process.execPath, ['server.js'], { stdio: 'inherit', cwd: process.cwd() });
  child.on('exit', (code, signal) => {
    if (signal === 'SIGINT' || code === 0) { console.log('[serve] clean exit — stopping'); process.exit(code ?? 0); }
    const now = Date.now();
    restarts = now - last < 5000 ? restarts + 1 : 1;
    last = now;
    const wait = Math.min(restarts * 500, 5000);
    console.error(`[serve] server.js died (${signal || 'code ' + code}) — restart #${restarts} in ${wait}ms`);
    setTimeout(run, wait);
  });
}

console.log('[serve] supervising server.js on :3000 — Ctrl+C to stop');
run();
