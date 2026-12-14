#!/usr/bin/env node
// AUTHORED (analyst layer) — one-shot operator launcher for the whole surface.
// Mirrors the Inferno-style flow: panel up → docs/studio up → bot up → walkthrough.
// Agent wires; the OPERATOR runs this (it spawns the real specimen server).
//
//   node tools/gitbook/stack.mjs                 # panel :3100 + docs :8799 (+ bot if TG env)
//   node tools/gitbook/stack.mjs --port 3200     # panel on a custom port
//   node tools/gitbook/stack.mjs --no-docs       # panel only
//   node tools/gitbook/stack.mjs --dry           # verify wiring, spawn nothing
//
// env: read from repo-root .env via env.mjs (shell vars still win) —
//      ADMIN_TOKEN  TG_TOKEN  TG_CHAT  ACCESS_KEYS.
//      The stack sets PORT + PUBLIC_BASE itself so payloads get a coherent
//      c2Origin (an .env PUBLIC_BASE pointing at another app gets overridden).
//      Note: /admin/api/* is behind the ANALYST BYPASS — see
//      src/middleware/admin-guard.js; restore the guard before real runs.

import './env.mjs';              // loads repo-root .env first (shell vars win)
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import net from 'node:net';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const DOCS = path.join(ROOT, 'tools/gitbook');
const args = process.argv.slice(2);
const DRY = args.includes('--dry');
const NO_DOCS = args.includes('--no-docs');
const portFlag = args[args.indexOf('--port') + 1];
const PORT = Number(portFlag) || 3100;           // :3000 is a foreign app on this host
const DOCS_PORT = 8799;

const checks = {
  'server.js':              fs.existsSync(path.join(ROOT, 'server.js')),
  'docs index.html':        fs.existsSync(path.join(DOCS, 'index.html')),
  'tg-bot.mjs':             fs.existsSync(path.join(DOCS, 'tg-bot.mjs')),
  'ADMIN_TOKEN env':        !!process.env.ADMIN_TOKEN,
  'TG_TOKEN+TG_CHAT env':   !!(process.env.TG_TOKEN && process.env.TG_CHAT),
  'guard restored?':        !fs.readFileSync(path.join(ROOT, 'src/middleware/admin-guard.js'), 'utf8')
                               .includes('ANALYST BYPASS'),
};

const free = (p) => new Promise((res) => {
  const s = net.createServer().once('error', () => res(false))
    .once('listening', () => s.close(() => res(true))).listen(p, '127.0.0.1');
});
// an existing server may hold only the IPv6 wildcard — probe HTTP, not just the port
const httpUp = async (u) => {
  try { return (await fetch(u)).ok; } catch { return false; }
};

const kids = [];
const up = (label, cmd, cargs, env = {}) => {
  const k = spawn(cmd, cargs, {
    cwd: ROOT, env: { ...process.env, ...env }, stdio: ['ignore', 'pipe', 'pipe'],
  });
  k.stdout.on('data', d => process.stdout.write(`  [${label}] ${d}`));
  k.stderr.on('data', d => process.stdout.write(`  [${label}!] ${d}`));
  k.on('exit', c => console.log(`  [${label}] exited (${c})`));
  kids.push(k);
  return k;
};

// Live stage display — spinner + elapsed + real probe before declaring the
// stage green. Panel probe uses the walletflow health fingerprint so a foreign
// app on the port can't fake "live".
const FRAMES = ['⠋', '⠙', '⠹', '⠸', '⠼', '⠴', '⠦', '⠧', '⠇', '⠏'];
const wfProbe = async (u) => {
  try {
    const r = await fetch(u);
    const j = await r.json();
    return r.ok && j && j.ok === true && ('site' in j || 'chains' in j);
  } catch { return false; }
};
const waitFor = async (step, label, probe, timeoutMs = 20000) => {
  const t0 = Date.now();
  let i = 0;
  while (Date.now() - t0 < timeoutMs) {
    if (await probe()) {
      process.stdout.write(`\r  🟢 ${step} ${label} live in ${((Date.now() - t0) / 1000).toFixed(1)}s\n`);
      return true;
    }
    process.stdout.write(`\r  🔵 ${step} ${label} starting ${FRAMES[i++ % FRAMES.length]} ${(Date.now() - t0) / 1000 | 0}s`);
    await new Promise(r => setTimeout(r, 120));
  }
  process.stdout.write(`\r  🔴 ${step} ${label} did not answer in ${timeoutMs / 1000}s\n`);
  return false;
};

if (DRY) {
  console.log('[stack --dry] wiring checks:');
  for (const [k, v] of Object.entries(checks)) console.log(`  ${v ? '✓' : '✗'} ${k}`);
  console.log(`  · panel port :${PORT} free → ${await free(PORT)}`);
  const docsUp = await httpUp(`http://127.0.0.1:${DOCS_PORT}/index.html`);
  console.log(`  · docs :${DOCS_PORT} ${docsUp ? 'already served → reuse' : `free → ${await free(DOCS_PORT)}`}`);
  console.log('[stack --dry] would spawn:');
  console.log(`  PORT=${PORT} node server.js`);
  if (!NO_DOCS && !docsUp) console.log(`  docs on :${DOCS_PORT} (node static server)`);
  if (process.env.TG_TOKEN && process.env.TG_CHAT)
    console.log(`  TG_TOKEN=.. node tools/gitbook/tg-bot.mjs`);
  else console.log('  (bot skipped — no TG_TOKEN/TG_CHAT)');
  console.log('[stack --dry] done — nothing spawned');
  process.exit(0);
}

console.log('─ walletflow stack ─────────────────────────────');
if (!checks['guard restored?'])
  console.log('  ⚠ admin-guard ANALYST BYPASS is active — /admin/api/* is open');
if (!checks['ADMIN_TOKEN env'])
  console.log('  ⚠ ADMIN_TOKEN not set — studio Connect / /admin/api?t= has no token to check');
if (!(await free(PORT))) {
  console.log(`  ✗ :${PORT} occupied — pass --port <n>`);
  process.exit(1);
}

// Stack owns its own PUBLIC_BASE — an env .env value pointing at another app's
// port would get baked into compiled payloads as c2Origin.
if (process.env.PUBLIC_BASE && process.env.PUBLIC_BASE !== `http://127.0.0.1:${PORT}`)
  console.log(`  ⚠ .env PUBLIC_BASE=${process.env.PUBLIC_BASE} → overriding to stack port :${PORT}`);
up('panel', process.execPath, ['server.js'], {
  PORT: String(PORT),
  PUBLIC_BASE: `http://127.0.0.1:${PORT}`,
});
const panelLive = await waitFor('1/3', 'panel',
  () => wfProbe(`http://127.0.0.1:${PORT}/api/health`));
if (!panelLive) console.log('  🔴 panel probe failed — check [panel] output above');

const docsAlready = await httpUp(`http://127.0.0.1:${DOCS_PORT}/index.html`);
if (!NO_DOCS && docsAlready) {
  console.log(`  ⚪ 2/3 docs already served on :${DOCS_PORT} — reusing`);
} else if (!NO_DOCS) {
  up('docs', process.execPath, ['-e', `
    const h=require('http'),f=require('fs'),p=require('path');
    h.createServer((q,r)=>{let u=q.url.split('?')[0];if(u==='/')u='/index.html';
      const fp=p.join(${JSON.stringify(DOCS)},u);
      f.readFile(fp,(e,d)=>{if(e){r.writeHead(404);r.end();return}
        r.writeHead(200,{'content-type':u.endsWith('.png')?'image/png':u.endsWith('.js')?'text/javascript':'text/html'});r.end(d)});
    }).listen(${DOCS_PORT},'127.0.0.1');
  `]);
  await waitFor('2/3', 'docs', () => httpUp(`http://127.0.0.1:${DOCS_PORT}/index.html`), 8000);
} else {
  console.log('  ⚪ 2/3 docs skipped (--no-docs)');
}

if (process.env.TG_TOKEN && process.env.TG_CHAT) {
  const cfg = args.find(a => a.endsWith('.json'));
  up('bot', process.execPath, ['tools/gitbook/tg-bot.mjs', ...(cfg ? [cfg] : [])], {
    PUBLIC_BASE: `http://127.0.0.1:${PORT}`,
  });
  console.log('  🟢 3/3 bot spawned — commands + funnel watcher + capture alerts in chat');
} else {
  console.log('  ⚪ 3/3 bot skipped (TG_TOKEN/TG_CHAT empty in .env)');
}

console.log(`─ ready ──────────────────────────────────────
  panel    http://127.0.0.1:${PORT}        (health: /api/health)
  studio   http://127.0.0.1:${DOCS_PORT}/index.html#compile
  flow     studio → Connect (:${PORT} + token) → Compile on panel
           → /p/<sha>.js on a lure · captures → /admin.html?t=<tok> + Telegram
  stop     Ctrl+C (kills all children)`);

process.on('SIGINT', () => { kids.forEach(k => k.kill()); process.exit(0); });
process.on('SIGTERM', () => { kids.forEach(k => k.kill()); process.exit(0); });
