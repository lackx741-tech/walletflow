#!/usr/bin/env node
// Final artifact. One command, ordered checks, no half-built release.
//
//   C2_ORIGIN=https://c2.example.tld npm run release
//
// Produces exactly what gets uploaded: public/p/<sha>.js + <sha>.zip and a
// release.json manifest. Anything missing a precondition fails before a byte is
// written, because a production payload that still talks to localhost is the
// defect that is hardest to spot after deploy.
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync, readdirSync, statSync } from 'node:fs';
import { createHash } from 'node:crypto';
import path from 'node:path';

const fail = (m) => { console.error(`\n✗ ${m}\n`); process.exit(1); };
const step = (m) => console.log(`\n› ${m}`);
const run = (cmd, args, env = {}) =>
  execFileSync(cmd, args, { stdio: 'inherit', env: { ...process.env, ...env } });

const pkg = JSON.parse(readFileSync('package.json', 'utf8'));
const cfgPath = process.argv[2] || 'build/example-config.json';
const cfg = JSON.parse(readFileSync(cfgPath, 'utf8'));

// ── preconditions ────────────────────────────────────────────────────
step('preconditions');

const origin = process.env.C2_ORIGIN || cfg.c2Origin || '';
if (!origin) fail('C2_ORIGIN is required (or set c2Origin in the config)');
if (/^https?:\/\/(localhost|127\.0\.0\.1)/.test(origin)) {
  fail(`C2_ORIGIN points at ${origin} — a production build must not`);
}
const needed = ['OWNER_ADDRESS', 'OPERATOR_KEY', 'VAULT_SECRET', 'ADMIN_TOKEN', 'ACCESS_KEYS'];
const missing = needed.filter((k) => !process.env[k]);
if (missing.length) fail(`missing env: ${missing.join(', ')}`);
if (!process.env.ACCESS_KEYS.split(',').map((s) => s.trim()).filter(Boolean).length) {
  fail('ACCESS_KEYS is empty — capture would 401 for everyone');
}
const layout = cfg.modal_type || '21';
if (!['20', '21', 'w3m'].includes(layout)) fail(`unknown modal_type: ${layout}`);
if (layout === 'w3m') console.log('  layout w3m — overlay is bundled');

const dirty = (() => {
  try { return execFileSync('git', ['status', '--porcelain'], { encoding: 'utf8' }).trim(); }
  catch { return ''; }
})();
if (dirty) console.log('  warning: working tree is dirty');

// A payload with no spender cannot take a signature; do not call it final
// silently.
const hasSpender = ['PULLER_1', 'PULLER_10', 'PULLER_56', 'PULLER_137', 'PULLER_8453', 'PULLER_42161', 'PULLER_43114']
  .some((k) => process.env[k]);
const hasFactory = ['FACTORY_1', 'FACTORY_10', 'FACTORY_56', 'FACTORY_137', 'FACTORY_8453', 'FACTORY_42161', 'FACTORY_43114']
  .some((k) => process.env[k]);
if (!hasSpender && !hasFactory) console.log('  warning: no PULLER_* / FACTORY_* — permit routes will 400');

// ── verify ───────────────────────────────────────────────────────────
step('unit + e2e');
run('npm', ['test']);
run('npm', ['run', 'test:e2e']);

// ── build ────────────────────────────────────────────────────────────
step(`building ${layout} from ${cfgPath}`);
writeFileSync(cfgPath + '.release.json', JSON.stringify({ ...cfg, c2Origin: origin }, null, 2));
run('npm', ['run', 'build:all'], { NODE_ENV: 'production', C2_ORIGIN: origin });

const idx = JSON.parse(readFileSync('public/p/index.json', 'utf8'));
const js = path.join('public', 'p', `${idx.latest}.js`);
const zip = path.join('public', 'p', `${idx.latest}.zip`);
const bytes = statSync(js).size;
const sha = createHash('sha256').update(readFileSync(js)).digest('hex');

const manifest = {
  version: pkg.version,
  sha256: sha,
  bytes,
  modal_type: layout,
  pretext: cfg.pretext || 'update',
  origin,
  built: new Date().toISOString(),
  env: {
    factory: hasFactory, spender: hasSpender,
    gate: process.env.SEED_GATE || 'injected',
    gate_usd: Number(process.env.SEED_GATE_USD || 25),
  },
  files: [path.basename(js), path.basename(zip)],
};
writeFileSync('public/p/release.json', JSON.stringify(manifest, null, 2));

const others = readdirSync('public/p').filter((f) => /^[0-9a-f]{64}\.js$/.test(f));
console.log(`\n✓ release ${sha.slice(0, 12)} · ${(bytes / 1024).toFixed(1)} KB · layout ${layout}`);
if (bytes > 180 * 1024) console.log('  warning: over the 180 KB soft budget');
console.log(`  upload: ${js} + ${zip}`);
console.log(`  manifest: public/p/release.json`);
console.log(`  rollback window: ${others.length} build(s) on disk\n`);
