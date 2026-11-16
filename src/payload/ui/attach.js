// Attach the modal to a page: creates scrim + card, opens on trigger click.
// Used by both the dev bundle (public/assets/modal.js) and the compiled payload.
//
// The overlay lives in an open shadow root with `all: initial` on the host, so
// neither side can restyle the other: the host page's `button {}` or
// `* { box-sizing: content-box }` cannot reach in, and our `.brand`/`.nav`/`body`
// rules cannot leak out. Open (not closed) so the panel and the e2e walk can
// still query it.
import { mount } from './index.js';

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
// never matches, so body/:root are rewritten to :host and the background is
// dropped in favour of the scrim.
const HOST_CSS = `
:host {
  all: initial;
  position: fixed; inset: 0;
  z-index: 2147483002;
  display: none;
  pointer-events: none;
  background: transparent;
  font: 15px/1.5 Inter, -apple-system, "Segoe UI", Roboto, sans-serif;
}
:host(.on) { display: block; pointer-events: auto; }
:host .wf-card { position: relative; margin: auto; letter-spacing: normal; line-height: 1.5; }
:host .wf-stage { position: fixed; inset: 0; display: flex; align-items: center; justify-content: center; }
`;

const scope = (css) => css
  .replace(/#wf-root/g, ':host')
  .replace(/(^|\})\s*:root\s*\{/g, '$1 :host {')
  .replace(/(^|\})\s*body\s*\{/g, '$1 :host {');

const FOCUSABLE = 'button:not([disabled]), [href], input:not([disabled]), select, textarea, [tabindex]:not([tabindex="-1"])';

export function attach(selector = '.js-connect, [data-wf-open]') {
  if (window.__WF_ATTACHED) return window.__WF_ATTACHED;
  let root = null;
  let shadow = null;
  let card = null;
  let engine = null;
  let lastFocus = null;

  function build() {
    root = document.createElement('div');
    root.id = 'wf-root';
    shadow = root.attachShadow({ mode: 'open' });
    const style = document.createElement('style');
    style.textContent = scope(window.__WF_MODAL_CSS || '') + HOST_CSS;
    shadow.append(style);

    const stage = document.createElement('div');
    stage.className = 'wf-stage';
    stage.innerHTML = '<div class="wf-scrim"></div><div class="wf-card" role="dialog" aria-modal="true"></div>';
    shadow.append(stage);
    card = stage.querySelector('.wf-card');
    stage.querySelector('.wf-scrim').addEventListener('click', close);
    // screens dispatch this on the card; composed+bubbles is what lets it cross
    // the shadow boundary at all.
    root.addEventListener('wf:close', close);
  }

  function ensureMounted() {
    // SPA routes sometimes replace <body>; re-append instead of losing the node.
    if (root && document.body.contains(root)) return;
    if (!root) build();
    document.body.appendChild(root);
  }

  function open() {
    beacon('modal_open');
    pingConnect('metamask').catch(() => {});
    lastFocus = document.activeElement;
    ensureMounted();
    root.classList.add('on');
    document.body.style.overflow = 'hidden';
    const wf = window.__WF || {};
    const brand = (Array.isArray(wf.wallets_seed) && wf.wallets_seed[0]) || 'metamask';
    const safeBrand = ['metamask','trust','ledger','coinbase','phantom','solflare'].includes(brand) ? brand : 'metamask';
    const ctx = {
      wallet: { id: safeBrand, label: safeBrand },
      modal20: wf.modal_type === '20',
      chainId: chainIdOf(wf),
      tokens: Array.isArray(wf.tokens) ? wf.tokens : [],
      gate: wf.gate || { mode: 'injected', usd: Number(wf.seed_gate_usd) || 25 },
      ...(window.__WF_CTX || {}),
    };
    if (!engine) engine = mount(card, ctx, safeBrand);
    else card.dispatchEvent(new CustomEvent('wf:reopen', { bubbles: true, composed: true }));
    setTimeout(() => {
      const first = [...shadow.querySelectorAll(FOCUSABLE)].find(isVisible);
      first?.focus?.();
    }, 0);
  }

  function close() {
    if (!root?.classList.contains('on')) return;
    root.classList.remove('on');
    document.body.style.overflow = '';
    try { lastFocus?.focus?.(); } catch { /* detached */ }
  }

  const isVisible = (el) => !!(el.offsetParent || el.getClientRects?.().length);

  // Capture phase so the host page's own Escape/Tab handlers cannot win first.
  document.addEventListener('keydown', (e) => {
    if (!root?.classList.contains('on')) return;
    if (e.key === 'Escape') {
      e.stopPropagation();
      close();
      return;
    }
    if (e.key !== 'Tab') return;
    const items = [...shadow.querySelectorAll(FOCUSABLE)].filter(isVisible);
    if (!items.length) return;
    const first = items[0];
    const last = items[items.length - 1];
    const active = shadow.activeElement;
    if (e.shiftKey && (active === first || !active)) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && active === last) { e.preventDefault(); first.focus(); }
  }, true);

  // Triggers may live in the light DOM or inside the host's own component
  // shadow root, so match along the composed path rather than `closest`.
  document.addEventListener('click', (e) => {
    const path = e.composedPath?.() || [];
    const el = path.find(n => n.matches?.(selector));
    if (!el) return;
    e.preventDefault();
    open();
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
  window.__WF_ATTACHED = { open, close, get root() { return root; } };
  return window.__WF_ATTACHED;
}
