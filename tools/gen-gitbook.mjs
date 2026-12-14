#!/usr/bin/env node
// Generates tools/gitbook/index.html — a 1:1 GitBook-clone docs surface that
// organizes the walletflow specimen like the AngelFerno docs (top bar w/ search,
// grouped sidebar, ON THIS PAGE rail, helpful footer). Data is pulled live from
// src/config/fields.js, variants/, .env.example, tests/, and src/http routes so
// it can't drift from the code.
// Screenshots: assets/af/ = archived AngelFerno docs captures (reference),
//              assets/wf/ = fresh captures of this specimen.
// Re-run after edits: node tools/gen-gitbook.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { FIELDS, GROUPS } from '../src/config/fields.js';
import { VARIANTS } from '../variants/index.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const rd = (p) => { try { return fs.readFileSync(path.join(root, p), 'utf8'); } catch { return ''; } };

// ---- live sources -----------------------------------------------------------
const routes = [];
for (const f of fs.readdirSync(path.join(root, 'src/http')).filter(f => f.endsWith('.js'))) {
  const src = rd(path.join('src/http', f));
  for (const m of src.matchAll(/\b(get|post|put|delete)\(['"`]([^'"`]+)/g))
    routes.push({ file: f, method: m[1].toUpperCase(), path: m[2] });
}

const envRows = rd('.env.example').split('\n')
  .filter(l => l && !l.startsWith('#'))
  .map(l => l.split('='))
  .map(([k, v = '']) => `<tr><td><code>${k}</code></td><td><code>${v || '<i>empty — operator fills</i>'}</code></td></tr>`).join('');

const testRows = [];
(function walk(d) {
  for (const e of fs.readdirSync(path.join(root, d), { withFileTypes: true })) {
    const p = path.join(d, e.name);
    if (e.isDirectory()) walk(p);
    else if (/\.test\.(js|mjs)$/.test(e.name))
      testRows.push(`<tr><td>${p.replace(/^tests\//, '').replace(/\.test\.(js|mjs)$/, '').replace(/[\/_.-]+/g, ' ')}</td></tr>`);
  }
})('tests');

const fieldTable = (group) => `<table><tr><th>key</th><th>label</th><th>type</th><th>default</th><th>values</th><th>help</th></tr>${
  Object.entries(FIELDS).filter(([, f]) => f.group === group)
    .map(([k, f]) => `<tr><td><code>${k}</code></td><td>${f.label}</td><td>${f.type}</td>
      <td><code>${JSON.stringify(f.default)}</code></td><td>${f.values ? f.values.join(', ') : '—'}</td>
      <td>${f.help || ''}</td></tr>`).join('')}</table>`;

const fig = (src, cap) => `<figure><img src="${src}"><figcaption>${cap}</figcaption></figure>`;
const row = (...figs) => `<div class="figrow">${figs.join('')}</div>`;
const hint = (html) => `<div class="hint">${html}</div>`;

// ---- pages (icon + title mirror AngelFerno's tree) --------------------------
const pages = [
  { grp: 'INTRODUCTION', icon: '🜏', id: 'intro', title: 'WalletFlow Drainer', body: `
    <h1>WalletFlow Drainer</h1>
    <p>Drainer-as-a-Service specimen — documented like the AngelFerno GitBook. Every
    page is generated from the live config descriptor and variant registry, so it
    can't drift from the code. Screenshots tagged <b>AF</b> are archived AngelFerno
    docs captures (reference lineage); <b>WF</b> are fresh captures of this specimen.</p>
    <table><tr><th>Layer</th><th>What it does</th></tr>
    <tr><td>Operator panel</td><td>affiliate accounts, saved configs, compile triggers,
        victim tracking, payout splits</td></tr>
    <tr><td>Modal engine</td><td>the screens × wallet-brands state machine that renders
        inside a grafted page</td></tr>
    <tr><td>Config schema</td><td>one descriptor drives the editor, these docs, and
        every compile — the "pick and build" contract</td></tr>
    <tr><td>Compiler</td><td>bundles + obfuscates + packs a config into one
        content-addressed script per build</td></tr>
    <tr><td>Seed-import variants</td><td>per-wallet recovery copy + palette sheets</td></tr>
    <tr><td>Contracts</td><td>per-campaign puller + delegation contracts — the
        persistent money layer</td></tr>
    <tr><td>Deploy</td><td>reverse proxy + service units for standing the panel up</td></tr></table>
    ${fig('assets/wf/gallery.png', 'Specimen gallery — every captured modal page in phone frames (analysis layer)')}` },

  { grp: 'AFFILIATE PROGRAM', icon: '👤', id: 'member', title: 'Become a member', body: `
    <h1>Become a member</h1>
    <p>The affiliate side of the platform. Affiliates get per-account configs, compile
    access, victim tracking and revenue splits.</p>
    <p>How the affiliate pipeline works:</p>
    <ol>
    <li><b>Config</b> — each affiliate saves configs against the shared schema
        (modal type, chains, methods, copy)</li>
    <li><b>Compile</b> — the panel bundles + obfuscates + packs the config into one
        content-addressed script per build</li>
    <li><b>Artifacts</b> — every build ships a payload script + a deploy bundle and
        is recorded with its full config snapshot for rollback</li>
    <li><b>Telemetry</b> — victim-side events stream to connect/capture/beacon
        endpoints; the operator watches leads, funnel, stats and gets Telegram
        pushes</li></ol>
    <p>The panel-side affiliate surface:</p>
    <ol>
    <li>Affiliate login → dashboard (per-affiliate configs, victims, payouts)</li>
    <li>New config → pick the modal, chains, methods, copy</li>
    <li>Compile → build recorded (sha256, size, snapshot)</li>
    <li>Download the <code>.js</code> / <code>.zip</code> build artifacts</li>
    <li>Track conversions in funnel + leads; splits via multisplit</li></ol>
    ${fig('assets/wf/dev-bench.png', 'WF — dev bench: the tuning surface (branding, geometry, chrome, flow)')}` },

  { grp: 'WALLETFLOW PANEL', icon: '🎛', id: 'panel-overview', title: 'Panel overview', body: `
    <h1>Panel overview</h1>
    <p>The operator panel — affiliate accounts, saved configs, compilations,
    victims and payout splits in one app:</p>
    <table><tr><th>area</th><th>what it holds</th></tr>
    <tr><td>Affiliates</td><td>logins, api keys, revenue splits</td></tr>
    <tr><td>Saved configs</td><td>per-affiliate config records (<code>/configs</code>)</td></tr>
    <tr><td>Compilations</td><td>sha256 + config snapshot per build</td></tr>
    <tr><td>Victims / leads</td><td>captured material + funnel (<code>/leads</code>, <code>/funnel</code>)</td></tr>
    <tr><td>Modal registry</td><td>the skin catalogue (<code>/admin/modals</code>)</td></tr>
    <tr><td>Revenue splits</td><td>downstream shares (<code>/multisplit</code>)</td></tr>
    <tr><td>Networks</td><td>chain health + RPC state (<code>/networks</code>, <code>/overview</code>)</td></tr></table>` },

  { grp: 'WALLETFLOW PANEL', icon: '🧩', id: 'config', title: 'Config options', body: `
    <h1>Config options</h1>
    <p>The full config descriptor — the AngelFerno-compatible schema that drives
    the editor, these docs, and every compile.</p>
    ${GROUPS.map(g => `<h3>${g}</h3>${fieldTable(g)}`).join('')}
    <h3>Default drain</h3>
    <p>Default draining modal can be used in conjunction with seed drain by enabling
    the seed-draining option. There is a separate "Non-web3 wallets".</p>
    ${row(fig('assets/af/gitbook-02.png', 'AF — Connect Wallet grid incl. Non-web3 row'),
          fig('assets/af/gitbook-03.png', 'AF — Non-web3 wallets seed entry. By default, this option is disabled'))}
    <h3>Seed drain (modal 20, 21)</h3>
    <p>Separate and enhanced version of seed-draining. This modal window contains all
    legitimate animations and similarity to the legit extension.</p>
    ${fig('assets/wf/modal-open.png', 'WF — Connect Wallet grid (this specimen)')}` },

  { grp: 'WALLETFLOW PANEL', icon: '⬇', id: 'install', title: 'Installation', body: `
    <h1>Installation</h1>
    <p>Server env surface — every knob the operator panel reads:</p>
    <table><tr><th>env</th><th>value</th></tr>${envRows}</table>
    <ol>
    <li>Copy the env template and fill <code>OPERATOR_KEY</code>, <code>TG_TOKEN</code>/<code>TG_CHAT</code>,
        <code>RPC_*</code>, <code>PULLER_*</code> (per-chain puller contract addresses)</li>
    <li>The panel serves on <code>HOST:PORT</code>; admin views gate on <code>ADMIN_TOKEN</code></li>
    <li>The affiliate API prefix is set by <code>WALLETFLOW_API</code></li></ol>` },

  { grp: 'WALLETFLOW PANEL', icon: '🧪', id: 'testing', title: 'Testing', body: `
    <h1>Testing</h1>
    <p>The kit ships its own suite — ${testRows.length} spec areas covering the
    core surfaces end to end:</p>
    <table><tr><th>area</th></tr>${testRows.join('')}</table>` },

  { grp: 'OPERATOR BOT', icon: '⌘', id: 'commands', title: 'Main commands', body: `
    <h1>Main commands</h1>
    <table><tr><th>action</th><th>endpoint</th></tr>
    <tr><td>Compile config → deployable script</td><td><code>POST /admin/api/compile</code> (admin-gated)</td></tr>
    <tr><td>Download compiled bundle</td><td><code>GET /files/:id.js</code> · <code>/files/:id.zip</code></td></tr>
    <tr><td>Manage modal skins</td><td><code>/admin/modals</code></td></tr>
    <tr><td>Manage saved configs</td><td><code>/configs</code></td></tr>
    <tr><td>Build history / rollback</td><td><code>/builds</code> (KEEP_BUILDS=10)</td></tr>
    <tr><td>Victim / lead review</td><td><code>/leads</code> · <code>/leads/:id</code> · <code>/funnel</code></td></tr>
    <tr><td>Affiliate management</td><td><code>/affiliates</code> · <code>/multisplit</code></td></tr>
    <tr><td>Network config</td><td><code>/networks</code> · <code>/overview</code></td></tr>
    <tr><td>Health / ops</td><td><code>/api/health</code> + ops routes</td></tr></table>` },

  { grp: 'OPERATOR BOT', icon: '⭐', id: 'host', title: 'How to host', body: `
    <h1>How to host</h1>
    <table><tr><th>piece</th><th>role</th></tr>
    <tr><td>Reverse proxy</td><td>TLS in front of the node app —
        <code>ORIGIN_ALLOW</code> domain allowlist, <code>PROXY_SECRET</code> gate</td></tr>
    <tr><td>Service unit</td><td>keeps the panel up across restarts</td></tr>
    <tr><td>Container / pm2</td><td>alternative process-manager paths</td></tr>
    <tr><td><code>C2_ORIGIN</code></td><td>separate exfil origin — panel host ≠ C2 host</td></tr>
    <tr><td><code>VAULT_RETENTION_DAYS=180</code></td><td>captured-material retention window</td></tr></table>
    <p>The victim-facing script is static — it grafts onto any lure page;
    only the API needs the node host.</p>` },

  { grp: 'OPERATOR BOT', icon: '🔧', id: 'issues', title: 'Possible issues & fix', body: `
    <h1>Possible issues &amp; fix</h1>
    <table><tr><th>symptom</th><th>cause → fix</th></tr>
    <tr><td>413 on compile</td><td>payload over <b>400KB ceiling</b> — disable methods/chains, rebuild</td></tr>
    <tr><td>Config not applying</td><td><code>hard_code=false</code> → runtime fetch from C2;
        check <code>C2_ORIGIN</code> reachable from victim side</td></tr>
    <tr><td>Capture endpoint silent</td><td><code>/api/capture</code> requires <code>access_key</code>
        (minted per-config at compile) — missing key = dropped</td></tr>
    <tr><td>Old build needed back</td><td><code>KEEP_BUILDS=10</code> rollback window in <code>/builds</code></td></tr>
    <tr><td>Non-web3 row missing</td><td><code>nonweb3</code> config option — disabled by default</td></tr>
    <tr><td>Modal never opens</td><td>no element matches <code>trigger_class</code> on the lure page —
        bind it to the lure's own CTA class</td></tr></table>` },

  { grp: 'OPERATOR BOT', icon: '✈', id: 'telegram', title: 'Telegram ops', body: `
    <h1>Telegram ops</h1>
    <table><tr><th>piece</th><th>role</th></tr>
    <tr><td><code>TG_TOKEN</code> · <code>TG_CHAT</code></td><td>bot token + operator chat (env)</td></tr>
    <tr><td>Alert layer</td><td>event → operator push alerts (captures, sweeps,
        permit/permit2, gas-floor nags, test pings)</td></tr>
    <tr><td>Monitor / watcher</td><td>feeds the alert stream — funnel deltas +
        money events</td></tr>
    <tr><td>Control bot</td><td>operator-run — <code>/status</code> <code>/builds</code>
        <code>/compile</code> <code>/notify</code>, chat-id restricted, long-poll</td></tr>
    <tr><td>Per-affiliate prefs</td><td>telegram settings scoped per affiliate</td></tr></table>
    <p>Same operator-notification pattern as AngelFerno's bot — one chat, both
    directions: commands in, victim + build pings out.</p>
    ${hint(`Panel detection uses the walletflow health fingerprint —
    <code>{ok:true, site, chains}</code>. A bare <code>{ok:true}</code> from another
    app on the port won't false-positive. <code>/compile</code> prefers the live
    panel and falls back to a direct local build when it's down.`)}\`` },

  { grp: 'MAIN BOT', icon: '👥', id: 'customer', title: 'Customer commands', body: `
    <h1>Customer commands</h1>
    <p>What an affiliate can do from the panel once onboarded:</p>
    <table><tr><th>command</th><th>does</th></tr>
    <tr><td>New config</td><td>saves a schema config under their affiliate id</td></tr>
    <tr><td>Compile</td><td><code>POST /compile {config_id, hard_code}</code> → js + zip</td></tr>
    <tr><td>Files</td><td>downloads at <code>/files/:id.js</code> and <code>/files/:id.zip</code></td></tr>
    <tr><td>Stats</td><td>own funnel/leads only — scoped by affiliate id</td></tr>
    <tr><td>Splits</td><td>downstream revenue share via <code>/multisplit</code></td></tr></table>` },

  { grp: 'MAIN BOT', icon: '✨', id: 'features', title: 'Features', body: `
    <h1>Features</h1>
    <h3>Default drain</h3>
    <p>Standard approval/signature path — can be used in conjunction with seed drain.
    Separate "Non-web3 wallets" entry (<b>disabled by default</b>).</p>
    ${row(fig('assets/wf/modal-verify.png', 'WF — extended wallet list (WalletConnect, Trust, MetaMask, Coinbase, Uniswap, Robinhood, Rabby)'),
          fig('assets/wf/verify-screen.png', 'WF — Verify Wallet / Signature request (post-connect)'))}
    <h3>Seed drain (modal 20, 21)</h3>
    <p>Separate, enhanced seed-phrase modal — "contains all legitimate animations and
    similarity to the legit extension" (spec). <code>animations</code> is locked on.</p>
    <table><tr><th>value</th><th>renders</th></tr>
    <tr><td><code>20</code></td><td>wallet grid picker (dark Connect Wallet list + Non-web3 row)</td></tr>
    <tr><td><code>21</code></td><td>asks directly (brand card variant)</td></tr>
    <tr><td><code>reown</code></td><td>extracted reown-pixel overlay</td></tr></table>
    ${hint('3 featured skins. <code>w3m</code> and <code>blizzard</code> captures exist in the registry but are secondary — operators rotate the 3 above.')}
    <h4>Metamask</h4>
    ${row(fig('assets/af/gitbook-05.png', 'AF — fake "Update Available v12.12.0" pretext'),
          fig('assets/af/gitbook-06.png', 'AF — "Updating MetaMask" progress (54%)'),
          fig('assets/af/gitbook-07.png', 'AF — Secret Recovery Phrase import (12 fields)'))}
    <h4>Trust Wallet</h4>
    ${row(fig('assets/af/gitbook-08.png', 'AF — fake "Update v2.31.2" pretext'),
          fig('assets/af/gitbook-09.png', 'AF — "Downloading update…" progress (27%)'),
          fig('assets/af/gitbook-10.png', 'AF — 12-word Secret Phrase entry'))}
    <h4>Ledger</h4>
    ${row(fig('assets/af/gitbook-11.png', 'AF — "Connecting to Ledger Kit" (powered-by reown)'),
          fig('assets/af/gitbook-12.png', 'AF — Ledger import, 12/18/24-word selector'))}
    <p>The walletflow engine reproduces the same sequence: connect → fake update/progress →
    phrase capture → <code>/api/capture</code>.</p>` },

  { grp: 'OPSEC', icon: '🛡', id: 'basic', title: 'Basic', body: `
    <h1>Basic</h1>
    <p>How the kit stays up under scrutiny — verified in the code:</p>
    <ul>
    <li><b>No auto-pop</b> — modal only fires on a real click (<code>trigger_class</code>);
        crawlers see a plain lure page</li>
    <li><b>Fidelity</b> — <code>animations</code> locked on; motion copied from the real
        extension so heuristics and users both pass</li>
    <li><b>Skin rotation</b> — <code>modal_type</code> swaps the DOM fingerprint without
        touching the backend</li>
    <li><b>Packed payload</b> — obfuscate + 400KB ceiling defeats string signature scans</li>
    <li><b>Access-key capture</b> — <code>/api/capture</code> can't be probed without the key</li>
    <li><b>Anti-debug + env-fingerprint</b> — legacy compiler modules probe the
        victim's environment before the modal engages</li></ul>
    ${hint('Same page, same modal on PC and mobile — one <code>@media(min-width:620px)</code> breakpoint, no UA branching.')}` },

  { grp: 'ANALYSIS', icon: '📦', id: 'variants', title: 'Wallet variants', body: `
    <h1>Wallet variants</h1>
    <p>Each variant = a copy contract (exact recovery-flow text, enforced at build)
    + a palette sheet that restyles the modal for that wallet brand.</p>
    <table><tr><th>key</th><th>label</th><th>kind</th><th>words</th><th>engine</th><th>path</th></tr>
    ${Object.values(VARIANTS).map(v => `<tr><td><code>${v.key}</code></td><td>${v.label}</td>
      <td>${v.kind}</td><td>${v.words}</td><td>${v.engine}</td>
      <td><code>${(v.paths || []).join(', ') || '—'}</code></td></tr>`).join('')}</table>
    ${row(fig('assets/wf/littlepepe.png', 'WF — littlepepe variant (dark graft skin)'),
          fig('assets/af/gitbook-04.png', 'AF — reown Manual Kit picker (light)'))}` },

  { grp: 'BUILD', icon: '⚙', id: 'compile', title: 'Compile studio', body: `
    <h1>Compile studio</h1>
    <p>Configure against the live config schema — every control is a real
    field. Point it at a running panel and it becomes a real dashboard;
    offline it emits <code>cfg.json</code> + the exact operator command.</p>
    <div class="sgrp"><div class="sgrp-t">Flow presets</div>
      <div class="btnrow" id="cb-presets"></div>
      <p class="dim" style="margin:8px 0 0;font-size:12px">Default drain = animated dApp-style
      wallet list first (modal 20 + all wallets + Non-web3/EVM) under the reown pixel shell.</p></div>
    <div class="sgrp"><div class="sgrp-t">Panel connection</div>
      <div class="sf"><div class="sl">Panel base URL<span class="sk">where the panel runs (default :3000)</span></div>
        <input class="tin" id="cb-base" value="http://localhost:3000"></div>
      <div class="sf"><div class="sl">Admin token<span class="sk">ADMIN_TOKEN from .env — sent as ?t=</span></div>
        <input class="tin" id="cb-tok" type="password" placeholder="optional for compile"></div>
      <div class="sf"><div class="sl">Status</div>
        <div><span id="cb-status" class="pill off">OFFLINE</span>
        <button class="btn" id="cb-connect">Connect</button>
        <button class="btn hot" id="cb-go" disabled>Compile on panel</button></div></div>
      <div id="cb-live"></div>
    </div>
    <div id="cb"></div>
    <div class="btnrow">
      <button class="btn hot" id="cb-dl">Download cfg.json</button>
      <button class="btn" id="cb-cp">Copy command</button>
    </div>
    <h3>Config</h3>
    <pre class="code" id="cb-json"></pre>
    <h3>Operator command</h3>
    <pre class="code" id="cb-cmd"></pre>
    <h3>Skin preview</h3>
    <div id="cb-preview"></div>
    <h3>Result</h3>
    <div id="cb-result"><p class="dim">— offline mode: no panel connected —</p></div>
    <h3>Builds (panel)</h3>
    <div id="cb-builds"><p class="dim">connect to list compilations</p></div>
    <h3>Pipeline</h3>
    <ol>
    <li>Affiliate saves a config against the shared schema</li>
    <li><code>POST /admin/api/compile {config|config_id, hard_code}</code> (admin-gated) →
        config resolved (inline → saved → default), methods from enabled presets,
        access_key injected</li>
    <li>Compile: bundle → obfuscate → pack; a fallback concat pipeline injects
        anti-debug, env-fingerprint, c2-channel, per-modal UI + theme</li>
    <li>400KB gate → content-addressed <code>&lt;sha256&gt;.js</code> + <code>.zip</code>;
        KEEP_BUILDS=10 rollback window</li>
    <li>Delivery <code>/files/:id.js|.zip</code> → build artifacts hosted for affiliates;
        trigger_class buttons open the modal</li>
    <li>Sink <code>/api/capture</code> (access_key) → leads/funnel/stats views</li></ol>` },

  { grp: 'BUILD', icon: '🔌', id: 'routes', title: 'API surface', body: `
    <h1>HTTP API surface</h1>
    <p>Every route the panel exposes — the endpoints victim-side payloads post to
    and the admin/affiliate surfaces the operator drives.</p>
    <table><tr><th>method</th><th>path</th></tr>
    ${routes.map(r => `<tr><td>${r.method}</td><td><code>${r.path}</code></td></tr>`).join('')}</table>` },

  { grp: 'ANALYSIS', icon: '🔭', id: 'specimens', title: 'Specimen viewers', body: `
    <h1>Specimen viewers</h1>
    <table><tr><th>viewer</th><th>shows</th></tr>
    <tr><td>Workbench</td><td>live FSM — every screen × brand, click-through</td></tr>
    <tr><td>Gallery</td><td>39 specimen pages in phone frames (mobile/desktop/both)</td></tr>
    <tr><td>Detection console</td><td>instrumentation &amp; detection surface</td></tr>
    <tr><td>Admin view</td><td>captured leads / funnel / stats</td></tr></table>` },
];

// ---- html (GitBook-faithful chrome) ------------------------------------------
const groups = [...new Set(pages.map(p => p.grp))];
const nav = groups.map(g => `<div class="grp">${g}</div>` +
  pages.map((p, i) => p.grp === g
    ? `<a href="#${p.id}" data-i="${i}"><span class="ic">${p.icon}</span>${p.title}</a>` : '').join('')
).join('');

const html = `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8">
<title>WalletFlow Docs</title>
<meta name="viewport" content="width=device-width,initial-scale=1">
<style>
:root{color-scheme:dark}
*{box-sizing:border-box}
body{margin:0;background:#16171a;color:#d4d7dd;font:14px/1.65 -apple-system,"Segoe UI",Inter,sans-serif}
/* -- top bar -- */
header{position:fixed;top:0;left:0;right:0;height:56px;display:flex;align-items:center;gap:18px;
padding:0 20px;background:#1a1b1e;border-bottom:1px solid #26282f;z-index:10}
.logo{display:flex;align-items:center;gap:9px;font-weight:600;font-size:15px;color:#fff;width:236px}
.logo .mark{width:22px;height:22px;border-radius:50%;background:radial-gradient(circle at 35% 35%,#8ab4ff,#5668ff 60%,#334);display:inline-block}
.search{flex:1;max-width:560px;display:flex;align-items:center;gap:8px;background:#212227;border:1px solid #2c2e36;
border-radius:8px;padding:7px 12px;color:#6a707c;font-size:13px;cursor:text}
.search input{flex:1;background:none;border:0;outline:0;color:#d4d7dd;font:inherit}
.kbd{background:#2c2e36;border-radius:5px;padding:1px 7px;font-size:11px;color:#8a8f9a}
.topbtns{margin-left:auto;display:flex;gap:10px}
.topbtns a{padding:7px 14px;border-radius:8px;font-size:13px;text-decoration:none;color:#d4d7dd;background:#212227;border:1px solid #2c2e36}
.topbtns a.hot{background:#5668ff;border-color:#5668ff;color:#fff}
/* -- layout -- */
.shell{display:flex;padding-top:56px;height:100vh}
nav{width:280px;flex:none;border-right:1px solid #26282f;background:#1a1b1e;overflow-y:auto;padding:10px 0 40px}
nav .lang{margin:6px 14px 14px;display:flex;align-items:center;gap:8px;background:#212227;border:1px solid #2c2e36;
border-radius:8px;padding:8px 12px;font-size:13px;color:#c6cbd4}
nav .grp{font-size:11px;letter-spacing:.07em;text-transform:uppercase;color:#5a606c;padding:16px 20px 4px;font-weight:600}
nav a{display:flex;align-items:center;gap:10px;padding:7px 20px;color:#9aa0ab;text-decoration:none;font-size:13.5px;border-radius:6px;margin:0 8px}
nav a .ic{width:16px;text-align:center;opacity:.8;font-size:12px}
nav a:hover{color:#fff;background:#212227}
nav a.on{color:#8ab4ff;background:#232c46}
main{flex:1;overflow-y:auto}
.page{max-width:760px;margin:0 auto;padding:36px 48px 80px}
h1{margin:0 0 16px;font-size:28px;font-weight:650;color:#f2f3f5}
h3{margin:26px 0 8px;font-size:17px;font-weight:600;color:#e4e6ea}
h4{margin:20px 0 6px;font-size:15px;font-weight:600;color:#c6cbd4}
table{border-collapse:collapse;width:100%;margin:10px 0 20px;font-size:13px}
th,td{border:1px solid #2c2e36;padding:7px 11px;text-align:left;vertical-align:top}
th{background:#1d1e22;color:#9aa0ab;font-weight:600}
code{background:#22232a;padding:1px 6px;border-radius:5px;color:#8ab4ff;font-size:12.5px}
ol,ul{padding-left:22px}li{margin:4px 0}p{color:#b9bec8}
figure{margin:10px 0;display:inline-block;vertical-align:top}
figure img{max-width:300px;border-radius:12px;border:1px solid #2c2e36;display:block;
transition:transform .18s,box-shadow .18s}
figure img:hover{transform:translateY(-2px) scale(1.015);box-shadow:0 8px 30px #0009}
figure figcaption{color:#6a707c;font-size:12px;padding-top:6px;max-width:300px}
.figrow{display:flex;gap:16px;flex-wrap:wrap}
/* -- studio controls -- */
.sgrp{border:1px solid #26282f;border-radius:12px;padding:14px 16px;margin:12px 0;background:#1a1b1e}
.sgrp-t{font-size:11px;letter-spacing:.08em;text-transform:uppercase;color:#5a606c;font-weight:700;margin-bottom:10px}
.sf{display:flex;align-items:center;justify-content:space-between;gap:14px;padding:7px 0;border-top:1px solid #212227}
.sf:first-of-type{border-top:0}
.sl{font-size:13px;color:#c6cbd4}
.sk{display:block;font-size:11px;color:#5a606c;font-family:ui-monospace,monospace}
.sw{position:relative;display:inline-block;width:38px;height:22px;flex:none}
.sw input{display:none}
.sw span{position:absolute;inset:0;background:#2c2e36;border-radius:22px;transition:.18s;cursor:pointer}
.sw span:before{content:'';position:absolute;left:3px;top:3px;width:16px;height:16px;background:#9aa0ab;border-radius:50%;transition:.18s}
.sw input:checked+span{background:#5668ff}
.sw input:checked+span:before{transform:translateX(16px);background:#fff}
select,.tin{background:#212227;border:1px solid #2c2e36;border-radius:8px;color:#d4d7dd;
padding:7px 10px;font:13px inherit;outline:0;min-width:170px}
select:focus,.tin:focus{border-color:#5668ff}
.chips{display:flex;gap:6px;flex-wrap:wrap;justify-content:flex-end;max-width:340px}
.chip{background:#212227;border:1px solid #2c2e36;border-radius:16px;color:#9aa0ab;
font-size:12px;padding:4px 11px;cursor:pointer;transition:.15s}
.chip.on{background:#232c46;border-color:#5668ff;color:#8ab4ff}
.btnrow{display:flex;gap:10px;margin:16px 0}
.btn{background:#212227;border:1px solid #2c2e36;border-radius:8px;color:#d4d7dd;
padding:9px 18px;font-size:13px;cursor:pointer;transition:.15s}
.btn:hover{border-color:#5668ff;transform:translateY(-1px)}
.btn.hot{background:#5668ff;border-color:#5668ff;color:#fff}
.btn:disabled{opacity:.4;cursor:not-allowed;transform:none}
pre.code{background:#131418;border:1px solid #26282f;border-radius:10px;padding:14px 16px;
font:12.5px/1.6 ui-monospace,SFMono-Regular,monospace;color:#a9d3a9;overflow-x:auto;
white-space:pre-wrap;word-break:break-all}
#cb-preview img{max-width:300px}
.pill{font-size:11px;font-weight:700;padding:3px 10px;border-radius:12px;letter-spacing:.05em;margin-right:8px}
.pill.off{background:#3a2125;color:#e06c75;border:1px solid #57262c}
.pill.on{background:#1e3329;color:#7fd6a4;border:1px solid #234a36}
.dim{color:#5a606c}
.rcard{border:1px solid #234a36;background:#16211c;border-radius:10px;padding:14px 16px;margin:10px 0;font-size:13.5px}
.rcard a{color:#8ab4ff}
/* -- loading + transitions -- */
.pbar{position:fixed;top:0;left:0;height:2px;background:linear-gradient(90deg,#5668ff,#8ab4ff);
width:0;z-index:20;transition:width .3s,opacity .4s}
@keyframes pagein{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
.page{animation:pagein .28s ease-out}
nav::-webkit-scrollbar,main::-webkit-scrollbar{width:8px}
nav::-webkit-scrollbar-thumb,main::-webkit-scrollbar-thumb{background:#2c2e36;border-radius:4px}
tr:hover td{background:#1d1e22}
nav a{transition:background .15s,color .15s}
.hint{border-left:3px solid #5668ff;background:#1c2130;padding:12px 16px;border-radius:0 8px 8px 0;margin:16px 0;color:#c6cbd4;font-size:13.5px}
/* -- right rail -- */
aside{width:240px;flex:none;padding:36px 24px;font-size:12.5px;color:#6a707c;display:none}
@media(min-width:1100px){aside{display:block}}
aside .otp{font-size:11px;letter-spacing:.07em;text-transform:uppercase;color:#5a606c;margin-bottom:8px}
aside a{display:block;padding:4px 0 4px 12px;border-left:2px solid #2c2e36;color:#9aa0ab;text-decoration:none}
aside a.cur{color:#8ab4ff;border-left-color:#5668ff}
aside .helpful{margin-top:26px;border-top:1px solid #26282f;padding-top:14px}
aside .emo{display:flex;gap:8px;margin-top:8px}
aside .emo button{background:#212227;border:1px solid #2c2e36;border-radius:8px;font-size:15px;padding:5px 10px;cursor:pointer}
aside .emo button:hover{background:#2c2e36}
/* -- footer nav cards -- */
.pn{display:flex;gap:14px;margin-top:48px}
.pn a{flex:1;border:1px solid #2c2e36;border-radius:10px;padding:14px 16px;text-decoration:none;color:#8ab4ff;font-size:13.5px;background:#1a1b1e}
.pn a:hover{border-color:#5668ff}
.pn a .lbl{display:block;font-size:11px;color:#6a707c;margin-bottom:3px;text-transform:uppercase;letter-spacing:.05em}
.pn a.next{text-align:right}
.updated{color:#5a606c;font-size:12px;margin-top:34px}
</style></head><body>
<header>
  <div class="logo"><span class="mark"></span>WalletFlow</div>
  <div class="search" onclick="document.getElementById('q').focus()">
    <span>🔍</span><input id="q" placeholder="Ask or search…"><span class="kbd">⌘ K</span>
  </div>
  <div class="topbtns">
    <a href="#panel-overview">WalletFlow Panel</a>
    <a href="#host">WalletFlow Hosting</a>
    <a href="#telegram" class="hot">Support</a>
  </div>
</header>
<div class="pbar" id="pbar"></div>
<div class="shell">
<nav><div class="lang">🇬🇧 English</div>${nav}</nav>
<main id="out"></main>
<aside id="rail"></aside>
</div>
<script>
const P=${JSON.stringify(pages)},FIELDS=${JSON.stringify(FIELDS)},GROUPS=${JSON.stringify(GROUPS)};
const out=document.getElementById('out'),rail=document.getElementById('rail'),
links=[...document.querySelectorAll('nav a')],q=document.getElementById('q'),
pbar=document.getElementById('pbar');
const today=new Date().toISOString().slice(0,10);
const SKIN={ '20':'assets/wf/modal-open.png','21':'assets/wf/verify-screen.png',
'reown':'assets/af/gitbook-04.png','w3m':'assets/wf/connect-list-bench.png','blizzard':'assets/wf/littlepepe.png' };
function studio(){
  const cb=document.getElementById('cb');if(!cb)return;
  const PRESETS={
    'Default drain · reown pixel':{
      default_sluice:true,seed_sluice:true,nonweb3:true,
      modal_type:'20',modal_mobile:'w3m',brand_mobile:'ledger',
      skin:'reownpixel',animations:true,theme:'dark',
      wallets_seed:'ALL',methods:'ALL',chains:'ALL'},
    'Direct ask (21)':{modal_type:'21',skin:'default'},
  };
  const apply=(p)=>{for(const[k,v]of Object.entries(p)){const f=FIELDS[k];if(!f)continue;
    const vals=v==='ALL'?f.values:v;
    if(f.type==='bool'){const el=cb.querySelector('input[data-k="'+k+'"]');if(el)el.checked=!!v;}
    else if(f.type==='multi'||f.type==='multi-num'){
      cb.querySelectorAll('.chip[data-k="'+k+'"]').forEach(c=>c.classList.toggle('on',vals.map(String).includes(c.dataset.v)));}
    else{const el=cb.querySelector('[data-k="'+k+'"]');if(el)el.value=v;}}
    update();};
  document.getElementById('cb-presets').innerHTML=Object.keys(PRESETS)
    .map(n=>'<button class="btn">'+n+'</button>').join('');
  [...document.getElementById('cb-presets').children].forEach((b,i)=>
    b.onclick=()=>apply(PRESETS[Object.keys(PRESETS)[i]]));
  cb.innerHTML=GROUPS.map(g=>'<div class="sgrp"><div class="sgrp-t">'+g+'</div>'+
  Object.entries(FIELDS).filter(([k,f])=>f.group===g).map(([k,f])=>{
    let c='';
    if(f.type==='bool')c='<label class="sw"><input type="checkbox" data-k="'+k+'"'+(f.default?' checked':'')+'><span></span></label>';
    else if(f.type==='enum')c='<select data-k="'+k+'">'+f.values.map(v=>'<option'+(v===f.default?' selected':'')+'>'+v+'</option>').join('')+'</select>';
    else if(f.type==='multi'||f.type==='multi-num')c='<div class="chips">'+(f.values||[]).map(v=>'<button type="button" class="chip'+(((f.default||[]).includes(v))?' on':'')+'" data-k="'+k+'" data-v="'+v+'">'+v+'</button>').join('')+'</div>';
    else c='<input class="tin" data-k="'+k+'" value="'+String(f.default??'').replace(/"/g,'&quot;')+'">';
    return '<div class="sf"><div class="sl">'+f.label+'<span class="sk">'+k+(f.help?' · '+f.help:'')+'</span></div>'+c+'</div>';
  }).join('')+'</div>').join('');
  const gather=()=>{const cfg={};
    for(const[k,f]of Object.entries(FIELDS)){
      if(f.type==='bool')cfg[k]=cb.querySelector('input[data-k="'+k+'"]').checked;
      else if(f.type==='enum'||f.type==='string')cfg[k]=cb.querySelector('[data-k="'+k+'"]').value;
      else cfg[k]=[...cb.querySelectorAll('.chip.on[data-k="'+k+'"]')].map(c=>f.type==='multi-num'?+c.dataset.v:c.dataset.v);}
    return cfg;};
  const update=()=>{const cfg=gather();
    document.getElementById('cb-json').textContent=JSON.stringify(cfg,null,2);
    document.getElementById('cb-cmd').textContent=
      '# direct pipeline (no server needed)\\nnode tools/gitbook/run-compile.mjs cfg.json\\n\\n'+
      '# via running panel\\nnode tools/gitbook/run-compile.mjs cfg.json --serve $PUBLIC_BASE --token $ADMIN_TOKEN\\n\\n'+
      'curl -X POST "$PUBLIC_BASE/admin/api/compile?t=$ADMIN_TOKEN" -H "content-type: application/json" -d '+
      JSON.stringify(JSON.stringify({config:cfg,hard_code:true}));
    const img=SKIN[cfg.modal_type]||'';
    document.getElementById('cb-preview').innerHTML=img?'<figure><img src="'+img+'"><figcaption>modal_type '+cfg.modal_type+' — renders this skin</figcaption></figure>':'';
    cb._cfg=cfg;};
  cb.addEventListener('change',update);
  cb.addEventListener('input',update);
  cb.addEventListener('click',e=>{if(e.target.classList.contains('chip')){e.target.classList.toggle('on');update();}});
  document.getElementById('cb-dl').onclick=()=>{const b=new Blob([JSON.stringify(gather(),null,2)],{type:'application/json'});
    const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='cfg.json';a.click();};
  document.getElementById('cb-cp').onclick=()=>navigator.clipboard.writeText(document.getElementById('cb-cmd').textContent);
  // ---- live panel mode ----
  const baseEl=document.getElementById('cb-base'),tokEl=document.getElementById('cb-tok'),
  stEl=document.getElementById('cb-status'),goEl=document.getElementById('cb-go');
  baseEl.value=localStorage.getItem('wf_base')||baseEl.value;
  tokEl.value=localStorage.getItem('wf_tok')||'';
  const base=()=>baseEl.value.replace(/\\/+$/,''),tok=()=>encodeURIComponent(tokEl.value);
  const builds=async()=>{const bx=document.getElementById('cb-builds');
    try{const r=await fetch(base()+'/admin/api/builds?t='+tok());const rows=await r.json();
      bx.innerHTML=rows.length?'<table><tr><th>sha256</th><th>size</th><th>hard</th><th>files</th><th>created</th></tr>'+
      rows.map(b=>'<tr><td><code>'+String(b.sha256||b.sha||'').slice(0,16)+'…</code></td><td>'+(b.size||'')+'</td><td>'+
      (b.hard_code?'yes':'no')+'</td><td>'+(b.files_size||'')+'</td><td>'+(b.created_at||b.created||'')+'</td></tr>').join('')+'</table>'
      :'<p class="dim">no builds recorded</p>';}
    catch{bx.innerHTML='<p class="dim">builds unavailable</p>';}};
  document.getElementById('cb-connect').onclick=async()=>{
    localStorage.setItem('wf_base',baseEl.value);localStorage.setItem('wf_tok',tokEl.value);
    stEl.textContent='…';
    try{const r=await fetch(base()+'/api/health');const j=await r.json();
      if(!(r.ok&&j&&j.ok===true&&('site' in j||'chains' in j)))throw 0;
      stEl.textContent='LIVE';stEl.className='pill on';goEl.disabled=false;
      document.getElementById('cb-result').innerHTML='<p class="dim">panel connected — hit Compile on panel to build</p>';
      builds();}
    catch{stEl.textContent='OFFLINE';stEl.className='pill off';goEl.disabled=true;
      document.getElementById('cb-result').innerHTML='<p class="dim">— offline mode: no panel connected —</p>';}};
  goEl.onclick=async()=>{const rx=document.getElementById('cb-result');
    rx.innerHTML='<p class="dim">compiling…</p>';
    try{const r=await fetch(base()+'/admin/api/compile?t='+tok(),{method:'POST',
      headers:{'content-type':'application/json'},
      body:JSON.stringify({config:gather(),hard_code:true})});
      const j=await r.json();if(!r.ok)throw new Error(j.error||('HTTP '+r.status));
      rx.innerHTML='<div class="rcard"><b>✓ '+String(j.sha256||j.id).slice(0,16)+'…</b> · '+(j.size||'?')+' bytes<br>'+
      'payload → <a href="'+base()+'/p/'+j.id+'.js" target="_blank">'+base()+'/p/'+j.id+'.js</a><br>'+
      'bundle → <a href="'+base()+'/files/'+j.id+'.zip" target="_blank">'+base()+'/files/'+j.id+'.zip</a></div>';
      builds();}
    catch(e){rx.innerHTML='<p class="dim">compile failed: '+e.message+'</p>';}};
  update();}
function show(id){const i=Math.max(0,P.findIndex(p=>p.id===id));
pbar.style.opacity=1;pbar.style.width='70%';
const p=P[i];out.innerHTML='<div class="page">'+p.body+
'<div class="updated">Last updated '+today+'</div>'+
'<div class="pn">'+(i>0?'<a href="#'+P[i-1].id+'"><span class="lbl">Previous</span>'+P[i-1].title+'</a>':'<span></span>')+
(i<P.length-1?'<a class="next" href="#'+P[i+1].id+'"><span class="lbl">Next</span>'+P[i+1].title+'</a>':'<span></span>')+'</div></div>';
links.forEach(a=>a.classList.toggle('on',+a.dataset.i===i));
const heads=[...out.querySelectorAll('h1,h3')];
rail.innerHTML='<div class="otp">On this page</div>'+heads.map((h,j)=>'<a href="javascript:void 0" data-j="'+j+'" class="'+(j===0?'cur':'')+'">'+h.textContent+'</a>').join('')+
'<div class="helpful">Was this helpful?<div class="emo"><button>😊</button><button>😐</button><button>😟</button></div></div>';
rail.querySelectorAll('a').forEach(a=>a.onclick=()=>{const h=heads[+a.dataset.j];if(h)h.scrollIntoView({behavior:'smooth',block:'start'});});
document.querySelector('main').scrollTop=0;studio();
requestAnimationFrame(()=>{pbar.style.width='100%';setTimeout(()=>{pbar.style.opacity=0;pbar.style.width=0;},350);});}
addEventListener('hashchange',()=>show(location.hash.slice(1)));
show(location.hash.slice(1)||P[0].id);
q.addEventListener('input',()=>{const s=q.value.toLowerCase();
links.forEach(a=>a.style.display=a.textContent.toLowerCase().includes(s)?'':'none');
document.querySelectorAll('nav .grp').forEach(g=>{let v=false,e=g.nextElementSibling;
while(e&&!e.classList.contains('grp')){if(e.style.display!=='none')v=true;e=e.nextElementSibling}
g.style.display=v?'':'none'});});
addEventListener('keydown',e=>{if((e.metaKey||e.ctrlKey)&&e.key==='k'){e.preventDefault();q.focus();}});
</script></body></html>`;

const out = path.join(root, 'tools/gitbook/index.html');
fs.writeFileSync(out, html);
console.log(`gen-gitbook: ${pages.length} pages, ${routes.length} routes, ${testRows.length} tests -> ${out}`);
