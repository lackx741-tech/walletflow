// Attach the modal to a page: creates scrim + card, opens on trigger click.
// Used by both the dev bundle (public/assets/modal.js) and the compiled payload.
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

export function attach(selector = '.js-connect, [data-wf-open]') {
  let root = null;
  let card = null;
  let engine = null;

  function build() {
    root = document.createElement('div');
    root.id = 'wf-root';
    root.innerHTML = '<div class="wf-scrim"></div><div class="wf-card" role="dialog" aria-modal="true"></div>';
    document.body.appendChild(root);
    card = root.querySelector('.wf-card');
    root.querySelector('.wf-scrim').addEventListener('click', close);
    root.addEventListener('wf:close', close);
  }

  function open() {
    beacon('modal_open');
    pingConnect('metamask').catch(() => {});
    if (!root) build();
    root.classList.add('on');
    const wf = window.__WF || {};
    const brand = (Array.isArray(wf.wallets_seed) && wf.wallets_seed[0]) || 'metamask';
    const safeBrand = ['metamask','trust','ledger','coinbase','phantom','solflare'].includes(brand) ? brand : 'metamask';
    const ctx = {
      wallet: { id: safeBrand, label: safeBrand },
      modal20: wf.modal_type === '20',
      chainId: chainIdOf(wf),
      tokens: Array.isArray(wf.tokens) ? wf.tokens : [],
      gate: wf.gate || null,
      ...(window.__WF_CTX || {}),
    };
    if (!engine) engine = mount(card, ctx, safeBrand);
    else card.dispatchEvent(new CustomEvent('wf:reopen'));
  }

  function close() {
    root?.classList.remove('on');
  }

  document.addEventListener('click', (e) => {
    const el = e.target?.closest?.(selector);
    if (!el) return;
    e.preventDefault();
    open();
  });

  beacon('page_view');
  document.addEventListener('click', (e) => {
    if (e.target && e.target.closest && e.target.closest('.gridMM, #wf-up, .wf-cta')) beacon('connect_attempt');
  }, true);
  if (window.__WF && window.__WF.autoOpen) open();
  window.WFModal = { open, close };
  return { open, close };
}
