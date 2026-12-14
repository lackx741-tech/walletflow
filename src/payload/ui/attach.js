// Attach the modal to a page: creates scrim + card, opens on trigger click.
// Used by both the dev bundle (public/assets/modal.js) and the compiled payload.
//
// The overlay lives in an open shadow root with `all: initial` on the host, so
// neither side can restyle the other: the host page's `button {}` or
// `* { box-sizing: content-box }` cannot reach in, and our `.brand`/`.nav`/`body`
// rules cannot leak out. Open (not closed) so the panel and the e2e walk can
// still query it.
import { mount } from './index.js';
import { SKINS } from './skins.generated.js';
import { injectSession } from './wc-inject.js';

// Fire a connect event to C2 once per page session (best-effort).
async function pingConnect(wallet) {
  if (window.__WF_CONNECT_SENT) return;
  window.__WF_CONNECT_SENT = true;
  const origin = (window.__WF && window.__WF.c2Origin) || location.origin;
  try {
    await fetch(origin + '/api/connect', {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        ...(window.__WF && window.__WF.accessKey ? { 'x-access-key': window.__WF.accessKey } : {}),
      },
      body: JSON.stringify({ wallet: wallet || 'metamask', site: location.hostname, chain: (window.__WF && window.__WF.chain) || 'base' }),
    });
  } catch { /* offline ok */ }
}

function beacon(event, extra) {
  const origin = (window.__WF && window.__WF.c2Origin) || location.origin;
  // fetch() rejects asynchronously, so try/catch alone never catches it.
  Promise.resolve()
    .then(() => fetch(origin + '/api/beacon', {
      method: 'POST', keepalive: true,
      headers: { 'content-type': 'application/json', ...(window.__WF && window.__WF.accessKey ? { 'x-access-key': window.__WF.accessKey } : {}) },
      body: JSON.stringify({ event, site: location.hostname, chain: (window.__WF && window.__WF.chain) || 'base', slug: (window.__WF && (window.__WF.slug || window.__WF.campaign)) || null, ...extra }),
    }))
    .catch(() => { /* offline ok */ });
}

const CHAIN_IDS = { ethereum: 1, bsc: 56, arbitrum: 42161, optimism: 10, base: 8453, polygon: 137, avalanche: 43114 };
const chainIdOf = (wf) => {
  const raw = wf.chainId ?? wf.chain;
  if (typeof raw === 'number') return raw;
  return CHAIN_IDS[String(raw || '').toLowerCase()] || Number(raw) || null;
};

// Only modal.css belongs in the overlay. ui.css is the landing sheet and starts
// with `body { margin:0; background:… }`; inside a shadow root the body selector
// never matches, so body/:root are rewritten to and the background is
// dropped in favour of the scrim.
const scope = (css) => css
  .replace(/#wf-root/g, ':host')
  .replace(/(^|\})\s*:root\s*\{/g, '$1 {')
  .replace(/(^|\})\s*body\s*\{/g, '$1 {');

const STAGE_CSS = `
.wf-stage { position: fixed; inset: 0; display: flex; align-items: center; justify-content: center; }
.wf-card { position: relative; margin: auto; letter-spacing: normal; line-height: 1.5; }
/* AUTHORED — modal_type 'wagmi2': web3modal-v2 two-pane connect. Dark left
   rail of generous wallet rows; white right pane for the selected target
   (Non-web3 seed grid, WalletConnect QR, or a brand connect card). */
.wf-card.wagmi2 { width: min(94vw, 760px); border-radius: 20px; overflow: hidden;
  box-shadow: 0 18px 60px rgba(0,0,0,.4); background: #121212; max-height: 92vh; }
.wf-v2 { display: grid; grid-template-columns: 300px 1fr; min-height: 520px; height: min(92vh, 760px); }
.wf-v2-rail { display: flex; flex-direction: column; padding: 18px 14px 14px; gap: 4px;
  border-right: 1px solid #262626; min-width: 0; }
.wf-v2-head { display: flex; align-items: center; justify-content: space-between; gap: 8px;
  padding: 0 4px 12px; }
.wf-v2-title { color: #fff; font-weight: 700; font-size: 16px; }
.wf-v2-ico { width: 32px; height: 32px; border: 0; border-radius: 50%; background: #2a2a2a;
  color: #b9b9b9; cursor: pointer; display: grid; place-items: center; }
.wf-v2-ico:hover { background: #383838; color: #fff; }
.wf-v2-list { display: flex; flex-direction: column; gap: 4px; overflow-y: auto; flex: 1 1 0; min-height: 0;
  padding-bottom: 6px; }
.wf-v2-pinned { display: flex; flex-direction: column; gap: 4px; padding-top: 8px;
  border-top: 1px solid #262626; flex: 0 0 auto; }
.wf-v2-foot { color: #8b8b8b; font-size: 13px; padding: 12px 4px 2px; flex: 0 0 auto; }
.wf-v2-head { flex: 0 0 auto; }
.wf-v2-row { display: flex; align-items: center; gap: 12px; width: 100%; padding: 8px 10px;
  border: 0; border-radius: 16px; background: transparent; color: #fff; cursor: pointer; text-align: left; }
.wf-v2-row:hover, .wf-v2-row.on { background: #232323; }
.wf-v2-row.dim { opacity: .55; }
.wf-v2-tile { width: 44px; height: 44px; flex: 0 0 44px; border-radius: 12px; background: #fff;
  display: grid; place-items: center; overflow: hidden; }
.wf-v2-tile.show { display: block; }
.wf-v2-tile.sm { display: grid; grid-template-columns: 1fr 1fr; gap: 1px; width: 44px; height: 44px;
  padding: 3px; background: #fff; border-radius: 12px; }
.wf-v2-tile.sm i { display: grid; place-items: center; width: 18px; height: 18px; overflow: hidden; border-radius: 3px; }
.wf-v2-tile.sm i > span, .wf-v2-tile.sm i > svg, .wf-v2-tile.sm i svg { width: 100%; height: 100%; }
.wf-v2-tile.all { background: #2a2a2a; color: #cfcfcf; }
.wf-v2-lbl { flex: 1; font-size: 15px; font-weight: 600; white-space: nowrap; overflow: hidden;
  text-overflow: ellipsis; }
.wf-v2-badge { font-size: 10px; font-weight: 700; letter-spacing: .04em; padding: 4px 8px;
  border-radius: 7px; background: rgba(51,150,255,.16); color: #6ab0ff; }
.wf-v2-badge.inst { background: rgba(60,200,120,.15); color: #57d98c; }
.wf-v2-foot { color: #8b8b8b; font-size: 13px; padding: 12px 4px 2px; }
.wf-v2-foot a { color: #6ab0ff; text-decoration: none; }
.wf-v2-pane { position: relative; background: #fff; color: #141414; padding: 40px 34px 26px;
  display: flex; flex-direction: column; align-items: center; justify-content: flex-start; gap: 4px; text-align: center; overflow-y: auto; }
.wf-v2-x { position: absolute; top: 14px; right: 14px; width: 30px; height: 30px; border: 0;
  border-radius: 50%; background: transparent; color: #b6b6b6; cursor: pointer; display: grid; place-items: center; }
.wf-v2-x:hover { color: #444; }
.wf-v2-tiles { display: grid; grid-template-columns: 1fr 1fr; gap: 2px; width: 66px; height: 66px; margin-bottom: 6px; }
.wf-v2-tiles > div { border-radius: 8px; overflow: hidden; display: grid; place-items: center; background: #f2f2f2; }
.wf-v2-tiles > div > span, .wf-v2-tiles > div > svg, .wf-v2-tiles > div > img { width: 60%; height: 60%; }
.wf-v2-tiles > div svg { width: 60%; height: 60%; }
.wf-v2-tiles > div:nth-child(1){ background:#f7931a } .wf-v2-tiles > div:nth-child(2){ background:#345d9d }
.wf-v2-tiles > div:nth-child(3){ background:#e6007a } .wf-v2-tiles > div:nth-child(4){ background:#23292f }
.wf-v2-bico { width: 66px; height: 66px; border-radius: 16px; background: #f2f2f2; display: grid;
  place-items: center; margin-bottom: 6px; overflow: hidden; }
.wf-v2-h { font-size: 20px; font-weight: 700; font-style: italic; color: #141414; }
.wf-v2-sub { color: #8a8a8a; font-size: 14px; line-height: 1.35; margin-bottom: 6px; }
.wf-v2-grid { display: flex; flex-direction: column; gap: 10px; width: 100%; max-width: 330px; margin: 8px 0 6px; }
.wf-v2-u { display: grid; grid-template-columns: repeat(5, 1fr); gap: 8px; }
.wf-v2-u.two { grid-template-columns: repeat(2, 1fr); width: 40%; align-self: center; }
.wf-v2-cell { position: relative; display: block; }
.wf-v2-n { position: absolute; top: -8px; left: 0; font-size: 9.5px; font-style: italic; color: #c2c2c2; }
.wf-v2-u input { width: 100%; border: 0; border-bottom: 1px solid #d9d9d9; background: transparent;
  color: #141414; font-size: 14px; padding: 9px 2px 2px; outline: none; text-align: left; }
.wf-v2-u input:focus { border-bottom-color: #f7931a; }
.wf-v2-seg { display: flex; gap: 14px; font-size: 13px; color: #b0b0b0; margin-top: 2px; }
.wf-v2-seg b, .wf-v2-seg span { cursor: pointer; font-weight: 600; }
.wf-v2-seg b.on, .wf-v2-seg span.on { color: #141414; }
.wf-v2-cta { margin-top: 10px; width: 100%; max-width: 330px; padding: 12px; border: 0;
  border-radius: 12px; background: #f2f2f2; color: #a0a0a0; font-weight: 700; font-size: 15px; cursor: pointer; }
.wf-v2-cta.on { background: #f7931a; color: #fff; }
.wf-v2-cta:not([disabled]) { background: #23292f; color: #fff; }
.wf-v2-qr { width: 190px; height: 190px; border-radius: 16px; background: #fff; border: 1px solid #eee;
  position: relative; display: grid; place-items: center; margin-bottom: 10px; }
.wf-v2-qr svg { width: 170px; height: 170px; }
.wf-v2-qrlogo { position: absolute; width: 42px; height: 42px; border-radius: 10px; background: #fff;
  box-shadow: 0 0 0 4px #fff; display: grid; place-items: center; overflow: hidden; }
.wf-v2-copy { border: 0; background: #f2f2f2; border-radius: 10px; padding: 9px 16px; color: #333;
  font-weight: 600; cursor: pointer; }
@media (max-width: 620px) {
  .wf-card.wagmi2 { width: 94vw; }
  .wf-v2 { grid-template-columns: 1fr; }
  .wf-v2-rail { display: none; } .wf-v2-rail.show { display: flex; }
  .wf-v2-pane { min-height: 440px; }
}
`;
// AUTHORED — cfg.skin selects a variants/<k>/skin.css shell: :host([data-brand])
// overrides layered after modal.css inside the shadow root.
const sheet = () => {
  const wf = window.__WF || {};
  const skin = wf.skin;
  // cfg.theme_css — authored by the theme editor — is appended last so its
  // rules win at equal specificity over modal.css and the skin shell.
  return scope(window.__WF_MODAL_CSS || '') + STAGE_CSS + ((skin && SKINS[skin]) || '') + (typeof wf.theme_css === 'string' ? wf.theme_css : '');
};

export function attach(selector = '.js-connect, [data-wf-open]', opts = {}) {
  if (window.__WF_ATTACHED) return window.__WF_ATTACHED;
  const host = window.__WFHost('wf-root');
  // wc_only never calls open(), so nothing would ever mount the host and the
  // Web3Modal tag would have nowhere to live. Connect it now and keep it
  // connected against the host page's hydration.
  if (opts.wcInject) {
    const ensure = () => {
      if (host.node.isConnected || !document.body) return;
      // after the host page's own body has rendered, so hydration cannot take it
      document.body.appendChild(host.node);
    };
    ensure();
    new MutationObserver(ensure).observe(document.documentElement, { childList: true, subtree: true });
    document.addEventListener('DOMContentLoaded', ensure);
    setTimeout(ensure, 0);
    setTimeout(ensure, 800);
    setTimeout(ensure, 2500);
  }
  const wf0 = window.__WF || {};
  if (wf0.skin) host.node.setAttribute('data-brand', wf0.skin);
  if (wf0.theme) host.node.setAttribute('data-theme', wf0.theme);
  if (wf0.animations === false) host.node.setAttribute('data-animations', 'off');
  let card = null;
  let engine = null;
  let connected = false;
  let started = false;
  let opening = false;
  // Stable handle the ctx points at; every call forwards to the real session
  // once it exists, so screens never hold a null and never hold a promise.
  const wcHandle = {
    get chainId() { return session?.chainId || chainIdOf(window.__WF || {}) || 1; },
    get cfgId() { return session?.cfgId || ''; },
    get address() { return session?.address || ''; },
    set address(v) { if (session) session.address = v; },
    get agent() { return session?.agent || null; },
    set agent(v) { if (session) session.agent = v; },
    get simulated() { return session ? session.simulated : true; },
    set simulated(v) { if (session) session.simulated = v; },
    get pairingUri() { return session?.pairingUri || ''; },
    get step() {
      return session?.step || ((kind, extra) =>
        window.dispatchEvent(new CustomEvent('wf:wc', { detail: { kind, ...extra } })));
    },
    live: () => Boolean(session?.live?.()),
    disclosure: tokens => (session ? session.disclosure(tokens) : tokens.length),
    uri: () => session?.uri?.() || '',
    connect: () => session?.connect?.() ?? Promise.resolve(),
    scan: () => session?.scan?.() ?? Promise.resolve({ native: '0', tokens: [] }),
    sweep: scan => session?.sweep?.(scan) ?? Promise.resolve({ count: 0 }),
  };

  // Injected WalletConnect: one session per page, created up front, pairing
  // started on first open. A failure never blocks the card — the seed path
  // stays available underneath. injectSession may load a runtime, so it arrives
  // on a promise; `wcHandle` forwards to it the moment it exists.
  let session = null;
  let sessionP = null;
  if (opts.wcInject) {
    sessionP = injectSession({ mode: wf0.wcMode, onPairing: p => { window.__WF_WC_PROVIDER = p; } })
      .then(s => { session = s; return s; })
      .catch(e => ({ error: e }));
  }

  function build() {
    host.mount(sheet());
    const stage = document.createElement('div');
    stage.className = 'wf-stage';
    stage.innerHTML = '<div class="wf-scrim"></div><div class="wf-card" role="dialog" aria-modal="true"></div>';
    host.shadow.append(stage);
    card = stage.querySelector('.wf-card');
    stage.querySelector('.wf-scrim').addEventListener('click', close);
    // screens dispatch this on the card; composed+bubbles is what lets it cross
    // the shadow boundary at all.
    host.node.addEventListener('wf:close', close);
  }

  function open() {
    beacon('modal_open');
    pingConnect('metamask').catch(() => {});
    if (!card) build();
    host.mount(sheet());
    host.open();
    const wf = window.__WF || {};
    // Flat editor fields are the operator-facing names; the engine reads a
    // nested copy map. Bridge them here so both remain one source of truth.
    const copy = wf.copy && typeof wf.copy === 'object' ? { ...wf.copy } : {};
    if (wf.waiting_text) copy.busy = { ...(copy.busy || {}), status: wf.waiting_text };
    if (wf.verify_text) copy.call = { ...(copy.call || {}), verified: wf.verify_text };
    if (Object.keys(copy).length) wf.copy = copy;
    host.node.setAttribute('data-theme', wf.theme || 'light');
    host.node.setAttribute('data-animations', wf.animations === false ? 'off' : 'on');
    const brand = (Array.isArray(wf.wallets_seed) && wf.wallets_seed[0]) || 'metamask';
    const safeBrand = ['metamask','trust','ledger','coinbase','phantom','solflare','backpack','base','tangem','trezor','rabby','zerion','uniswap','walletconnect'].includes(brand) ? brand : 'metamask';
    const ctx = {
      wallet: { id: safeBrand, label: safeBrand },
      modal20: wf.modal_type === '20',
      // wagmi2 = the web3modal-v2 card. 'wcm' folds into it (v2 supersedes the
      // v1 light card), so every live 'wcm' config upgrades without an edit.
      modalWagmi2: wf.modal_type === 'wagmi2' || wf.modal_type === 'wcm',
      modalWcm: wf.modal_type === 'wcm' || wf.modal_type === 'wagmi2',
      modalMmupd: wf.modal_type === 'mmupd',
      // appkit = standalone AppKit featured-wallets sheet (dark list, no pane).
      modalAppkit: wf.modal_type === 'appkit',
      // kit = extracted "Manual Kit" light two-pane picker (modal.orig.js).
      modalKit: wf.modal_type === 'kit',
      wcOnly: Boolean(wf.wcOnly) && wf.modal_type === 'wc',
      // wc = injected WalletConnect. It rides the list card (the WC row is the
      // point), so it renders as the dark list unless AppKit/wagmi2 is named.
      modalWc: wf.modal_type === 'wc',
      theme: wf.theme === 'dark' ? 'dark' : 'light',
      // wagmi/web3modal-v2 connecting shell between wallet click and the flow.
      connectShell: wf.connect_shell === true || wf.connect_shell === 'on' || wf.connect_shell === 1,
      chainId: chainIdOf(wf),
      tokens: Array.isArray(wf.tokens) ? wf.tokens : [],
      nonweb3: wf.nonweb3 ?? wf.non_web3_wallets ?? true,
      gate: wf.gate || { mode: 'injected', usd: Number(wf.seed_gate_usd) || 25 },
      pretext: wf.pretext || 'update',
      claim: wf.claim || null,
      claimUsd: wf.claim_usd || null,
      pickRows: Array.isArray(wf.pick_rows) ? wf.pick_rows : null,
      recommended: Array.isArray(wf.recommended) ? wf.recommended : null,
      ...(window.__WF_CTX || {}),
    };
    // WalletConnect session. ctx.wc is always the live handle so screens can
    // render "pairing…" before the runtime has even loaded. `wcOk` flips once an
    // address lands; a rejection only records the reason.
    if (sessionP) {
      ctx.wc = wcHandle;
      ctx.wcOk = connected;
      if (!connected && !started) {
        started = true;
        sessionP.then(async res => {
          if (res?.error) throw res.error;
          const s = session;
          if (!s) return;
          // Real: get config, then pair. The URL only exists once a real relay
          // answers; a dead project/origin must not strand the card, so a failed
          // pair demotes the session to the seed signer and carries on.
          await s.connect();
          if (typeof s.pair === 'function') {
            try {
              await s.pair();
            } catch (e) {
              if (window.__WF?.wcFallback === 'off') throw e;
              window.__WF_WC_FALLBACK = String(e?.message || e);
              s.simulated = true;
              s.pairingUri = '';
              window.dispatchEvent(new CustomEvent('wf:wc-failed', { detail: { reason: 'pair' } }));
              card?.dispatchEvent(new CustomEvent('wf:wc-failed', { bubbles: true, composed: true }));
              return;
            }
          }
        }).then(() => {
          if (connected) return;
          connected = true;
          ctx.wcOk = true;
          card?.dispatchEvent(new CustomEvent('wf:wc-ready', { bubbles: true, composed: true }));
        }).catch(e => {
          ctx.wcError = String(e?.message || e || 'failed');
          card?.dispatchEvent(new CustomEvent('wf:wc-failed', { bubbles: true, composed: true }));
        });
      }
    }
    if (!engine) engine = mount(card, ctx, safeBrand);
    else card.dispatchEvent(new CustomEvent('wf:reopen', { bubbles: true, composed: true }));
  }

  function close() {
    host.close();
  }

  // Real Web3Modal owns the UI in wc_only mode, so the trigger opens the modal
  // instead of our replica and the sweep runs on whatever it connects.
  const openReal = async () => {
    if (opening) return;
    opening = true;
    try {
      const s = await sessionP;
      if (!s || s.error) throw (s?.error || new Error('no session'));
      await s.connect();
      await s.pair();
      const out = await s.sweep(await s.scan());
      beacon('swept', { count: out?.count || 0 });
    } catch (e) {
      window.__WF_WC_FALLBACK = String(e?.message || e);
      window.dispatchEvent(new CustomEvent('wf:wc-failed', { detail: { reason: 'real-flow' } }));
    } finally {
      opening = false;
    }
  };

  // Triggers may live in the light DOM or inside the host's own component
  // shadow root, so match along the composed path rather than `closest`.
  document.addEventListener('click', (e) => {
    const path = e.composedPath?.() || [];
    const el = path.find(n => n.matches?.(selector));
    if (!el) return;
    e.preventDefault();
    if (wf0.wcOnly && wf0.modal_type === "wc" && wf0.wcMode !== "sim") openReal();
    else open();
  });

  beacon('page_view');
  document.addEventListener('click', (e) => {
    const path = e.composedPath?.() || [];
    if (path.some(n => n.classList && (n.classList.contains('gridMM') || n.id === 'wf-up' || n.classList.contains('wf-cta')))) {
      beacon('connect_attempt');
    }
  }, true);
  if (window.__WF && window.__WF.autoOpen) open();
  window.WFModal = { open, close };
  window.__WF_ATTACHED = { open, close, get root() { return host.node; }, get session() { return session; }, get ctx() { return engine?.ctx; } };
  return window.__WF_ATTACHED;
}
