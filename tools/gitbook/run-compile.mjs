#!/usr/bin/env node
// OPERATOR-RUN compile bridge — the agent wires, the operator runs.
//   node tools/gitbook/run-compile.mjs cfg.json           → direct build/payload.mjs
//   node tools/gitbook/run-compile.mjs cfg.json --serve http://localhost:3000 --token $ADMIN_TOKEN
//                                                         → POST /admin/api/compile on a live panel
// cfg.json is the config object the Compile Studio page emits
// ({modal_type, theme, chains, methods, ...}).
import './env.mjs';              // loads repo-root .env first (shell vars win)
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const execFileP = promisify(execFile);

const [cfgArg, ...rest] = process.argv.slice(2);
const serveIdx = rest.indexOf('--serve');
const serve = serveIdx > -1 ? rest[serveIdx + 1] : null;
const tokIdx = rest.indexOf('--token');
const token = tokIdx > -1 ? rest[tokIdx + 1] : (process.env.ADMIN_TOKEN || '');

if (!cfgArg || !fs.existsSync(cfgArg)) {
  console.error('usage: node tools/gitbook/run-compile.mjs <cfg.json> [--serve <base>] [--token <ADMIN_TOKEN>] [--dry]');
  process.exit(2);
}
const DRY = rest.includes('--dry');
const cfg = JSON.parse(fs.readFileSync(cfgArg, 'utf8'));
console.log(`[run-compile] cfg: modal_type=${cfg.modal_type} chains=${JSON.stringify(cfg.chains)} methods=${JSON.stringify(cfg.methods)}`);

if (DRY) {
  console.log('[run-compile --dry] wiring checks:');
  console.log(`  ✓ cfg.json exists + parses (modal_type=${cfg.modal_type})`);
  console.log(`  ${fs.existsSync(path.join(root, 'build', 'payload.mjs')) ? '✓' : '✗'} build/payload.mjs`);
  console.log(`  ${fs.existsSync(path.join(root, 'artifacts', 'compiler', 'compile.js')) ? '✓' : '✗'} artifacts/compiler fallback`);
  console.log(`  ${fs.existsSync(path.join(root, 'src', 'payload')) ? '✓' : '✗'} src/payload source tree`);
  console.log(`  ✓ would write ${path.join(root, 'public', 'p')}/<sha256>.js + .zip`);
  console.log('  · nothing executed — hand cfg.json to the operator to build');
  process.exit(0);
}

if (serve) {
  const body = JSON.stringify({ config: cfg, hard_code: true });
  const url = `${serve.replace(/\/$/, '')}/admin/api/compile?t=${encodeURIComponent(token)}`;
  const res = await fetch(url, {
    method: 'POST', headers: { 'content-type': 'application/json' }, body,
  });
  const out = await res.json().catch(() => ({}));
  console.log(`[run-compile] POST /admin/api/compile -> ${res.status}`);
  console.log(JSON.stringify(out, null, 2));
  process.exit(res.ok ? 0 : 1);
}

const outDir = path.join(root, 'public', 'p');
fs.mkdirSync(outDir, { recursive: true });
try {
  const { stdout, stderr } = await execFileP(
    process.execPath, [path.join(root, 'build', 'payload.mjs'), path.resolve(cfgArg)],
    { cwd: root },
  );
  if (stdout) console.log(stdout);
  if (stderr) console.error(stderr);
  const idx = path.join(outDir, 'index.json');
  if (fs.existsSync(idx)) {
    const builds = JSON.parse(fs.readFileSync(idx, 'utf8'));
    const latest = Array.isArray(builds) ? builds.at(-1) : builds;
    console.log('[run-compile] latest build:', JSON.stringify(latest, null, 2));
  }
  console.log(`[run-compile] done — bundle(s) in ${outDir}`);
} catch (e) {
  console.error('[run-compile] build failed:', e.message);
  if (e.stderr) console.error(e.stderr);
  process.exit(1);
}
