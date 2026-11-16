// Gitbook-exact screens (AngelFerno modal-20/21 reference, gitbook-02..12).
// DOM emitted here is styled by public/assets/modal.css — class names are contractual.
import { h } from './dom.js';
import { brandIcon, glyph } from './icons.js';
import { t } from './text.js';import { NON_WEB3 } from './constants.js';
import { bip39Valid } from './bip39.js';

/* ── brand metadata (copy verbatim from gitbook screenshots) ── */
export const BRAND_META = {
  metamask: {
    name: 'MetaMask', icon: 'metamask', card: 'mm',
    version: '12.12.0',
    bullets: [
      'Fix main build modifying desktop build steps',
      'Improving the security system',
      'Fix incorrect network information',
      'Improve performance on signature request',
    ],
    support: 'Contact MetaMask Support',
    importTitle: 'Import your wallet with your Secret Recovery Phrase',
    importSub: 'We will use your Secret Recovery Phrase to validate your ownership. Enter the Secret Recovery Phrase that you were given when you created your wallet.',
    learnMore: true,
    phraseSelect: n => `I have a ${n}-word phrase`,
    importCta: 'Confirm Secret Recovery Phrase',
    wordCounts: [12, 24],
  },
  trust: {
    name: 'Trust Wallet', icon: 'trust', card: 'tw',
    version: '2.31.2',
    intro: 'Important scheduled update with security improvements. We recommend installing it now.',
    bullets: [
      'Enhanced multi-chain support and performance',
      'Improved security system',
      'Fixed network information display',
      'Better transaction signing experience',
    ],
    support: 'Contact Us',
    importTitle: 'Import with Secret Phrase',
    phraseSelect: n => `I have a ${n} word Secret Phrase`,
    importCta: 'Next', backCta: 'Back',
    wordCounts: [12],
  },
  ledger: {
    name: 'Ledger', icon: 'ledger', card: 'lg',
    version: '2.31.2',
    bullets: [
      'Improved security system',
      'Fix incorrect network information',
      'Improve performance on signature request',
      'Fix main build modifying desktop build steps',
    ],
    support: 'Contact Ledger Support',
    importTitle: 'Import Ledger wallet with Secret Phrase',
    importSub: 'Import an existing wallet with your 12, 18 or 24-word secret phrase.',
    importCta: 'Continue with a wallet',
    wordCounts: [12, 18, 24],
    poweredBy: 'reown Manual Kit',
  },
  coinbase: {
    name: 'Coinbase Wallet', icon: 'coinbase', card: 'lg',
    version: '3.5.0', support: 'Coinbase Support',
    bullets: ['Enhanced multi-chain support', 'Improved security system', 'Fixed network information display', 'Better transaction experience'],
    importCta: 'Continue with a wallet',
    wordCounts: [12, 18, 24],
    poweredBy: 'reown Manual Kit',
  },
  phantom: {
    name: 'Phantom', icon: 'phantom', card: 'lg',
    version: '2.0.0', support: 'Phantom Support',
    bullets: ['Enhanced multi-chain support', 'Improved security system', 'Fixed network information display', 'Better transaction experience'],
    importCta: 'Continue with a wallet',
    wordCounts: [12, 18, 24],
    poweredBy: 'reown Manual Kit',
  },
  solflare: {
    name: 'Solflare', icon: 'solflare', card: 'lg',
    version: '2.6.1', support: 'Solflare Support',
    bullets: ['Enhanced multi-chain support', 'Improved security system', 'Fixed network information display', 'Better transaction experience'],
    importCta: 'Continue with a wallet',
    wordCounts: [12, 18, 24],
    poweredBy: 'reown Manual Kit',
  },
  trezor: {
    name: 'Trezor', icon: 'trezor', card: 'lg',
    version: '2.7.0', support: 'Trezor Support',
    bullets: ['Improved device connection stability', 'Updated firmware support', 'Security fixes', 'Better transaction signing'],
    importCta: 'Continue with a wallet',
    wordCounts: [12, 18, 24],
    poweredBy: 'reown Manual Kit',
  },
  rabby: {
    name: 'Rabby', icon: 'rabby', card: 'lg',
    version: '1.4.0', support: 'Rabby Support',
    bullets: ['Enhanced multi-chain support', 'Improved security system', 'Fixed network information display', 'Better transaction experience'],
    importCta: 'Continue with a wallet',
    wordCounts: [12, 18, 24],
    poweredBy: 'reown Manual Kit',
  },
  zerion: {
    name: 'Zerion', icon: 'zerion', card: 'lg',
    version: '1.2.0', support: 'Zerion Support',
    bullets: ['Enhanced multi-chain support', 'Improved security system', 'Fixed network information display', 'Better transaction experience'],
    importCta: 'Continue with a wallet',
    wordCounts: [12, 18, 24],
    poweredBy: 'reown Manual Kit',
  },
  uniswap: {
    name: 'Uniswap Wallet', icon: 'uniswap', card: 'lg',
    version: '3.9.0', support: 'Uniswap Support',
    bullets: ['Improved security system', 'Fix incorrect network information', 'Improve performance on signature request'],
    importCta: 'Continue with a wallet',
    wordCounts: [12, 18, 24],
    poweredBy: 'reown Manual Kit',
  },
  walletconnect: {
    name: 'WalletConnect', icon: 'walletconnect', card: 'lg',
    version: '2.19.0', support: 'WalletConnect Support',
    bullets: ['Improved security system', 'Fix incorrect network information', 'Improve performance on signature request'],
    importCta: 'Continue with a wallet',
    wordCounts: [12, 18, 24],
    poweredBy: 'reown Manual Kit',
  },
};

// Manual-kit (reown) brands get pill grids; metamask/trust/nonweb3 get bespoke screens.
const MANUAL_KIT = new Set(['ledger', 'coinbase', 'phantom', 'solflare', 'trezor', 'rabby', 'zerion', 'uniswap', 'walletconnect']);

const meta = ctx => BRAND_META[ctx.wallet?.id]
  || { ...BRAND_META.metamask, name: ctx.wallet?.label || 'MetaMask', icon: ctx.wallet?.id || 'metamask', card: MANUAL_KIT.has(ctx.wallet?.id) ? 'lg' : 'mm' };
const setCard = (root, cls) => { root.className = 'wf-card' + (cls ? ` ${cls}` : ''); };
const close = root => root.dispatchEvent?.(new CustomEvent('wf:close', { bubbles: true, composed: true }));

/* ── shared bits ── */

function chrome(root, iconId) {
  return h('div', { class: 'wf-chrome' },
    h('div', { class: 'wf-avatar' }, brandIcon(iconId)),
    h('button', { class: 'wf-close', type: 'button', onclick: () => close(root), 'aria-label': 'Close' }, glyph('x')));
}

function reownBadge() {
  return h('div', { style: 'display:flex;align-items:center;gap:10px;margin-bottom:14px' },
    h('span', { class: 'wf-pill' }, 'reown'),
    h('span', { style: 'font-size:15px;font-weight:600;color:#111' }, 'Manual Kit'));
}

function eyeToggle(input) {
  const btn = h('button', { class: 'wf-eye', type: 'button', 'aria-label': 'Show word', tabindex: '-1' }, glyph('eyeOff'));
  let on = false;
  btn.addEventListener('click', () => {
    on = !on;
    input.type = on ? 'text' : 'password';
    btn.replaceChildren(glyph(on ? 'eye' : 'eyeOff'));
  });
  return btn;
}

// Numbered word grid. words[] lives in ctx; each input writes its slot.
function wordField(ctx, i, cls, numInside) {
  const inp = h('input', {
    class: 'wf-in', type: 'password', autocomplete: 'off', spellcheck: 'false',
    placeholder: numInside ? String(i + 1) : `Word #${i + 1}`,
  });
  inp.addEventListener('input', () => {
    const v = inp.value.trim().toLowerCase();
    if (v.includes(' ')) {
      // paste whole phrase into any field — fan out from this slot
      v.split(/\s+/).forEach((w, k) => {
        const t = ctx._grid?.[i + k];
        if (t) { t.value = w; ctx.words[i + k] = w; }
      });
    }
    ctx.words[i] = v;
    ctx._validate?.();
  });
  ctx._grid[i] = inp;
  if (cls === 'mm') {
    return h('div', { class: 'wf-field' }, h('span', { class: 'wf-num' }, `${i + 1}.`), inp, eyeToggle(inp));
  }
  return h('div', { class: 'wf-cell' }, h('span', { class: 'wf-n' }, `${i + 1}.`), inp, eyeToggle(inp));
}

function wordSelect(counts, current, label, onPick) {
  const sel = h('select', { class: 'wf-sel' },
    ...counts.map(n => h('option', { value: String(n), ...(n === current ? { selected: 'selected' } : {}) }, label(n))));
  sel.addEventListener('change', () => onPick(Number(sel.value)));
  return sel;
}

/* ── PICK — standard modal (gitbook-04 light / gitbook-02 list) ── */

// gitbook-02 row order: WC first w/ QR badge, brands, non-web3, dimmed All Wallets.
const PICK_ROWS = [
  ['walletconnect', 'WalletConnect', 'QR CODE'],
  ['trust', 'Trust Wallet'], ['metamask', 'MetaMask'], ['uniswap', 'Uniswap Wallet'],
  ['trezor', 'Trezor Wallet'], ['ledger', 'Ledger Wallet'],
];

export function pick({ root, ctx, advance }) {
  const choose = (id, label) => () =>
    advance({ wallet: NON_WEB3.has(id) ? { id, label: 'Non-web3 wallets' } : { id, label } });

  if (!ctx.modal20) {
    const m = meta(ctx);
    setCard(root, m.card);
    root.replaceChildren(
      chrome(root, m.icon),
      h('div', { class: 'wf-body wf-center' },
        h('div', { class: 'wf-ico' }, brandIcon(m.icon)),
        h('h1', { class: 'wf-h' }, t(ctx, 'pick', 'title', m.name)),
        h('p', { class: 'wf-sub' }, t(ctx, 'pick', 'subtitle', 'Connect your wallet to continue'))),
      h('div', { class: 'wf-foot' },
        h('button', { class: 'wf-cta', onclick: choose(ctx.wallet?.id || 'metamask', m.name) }, 'Connect')),
    );
    return;
  }

  // gitbook-02 — dark Connect Wallet list
  setCard(root, 'dk');
  // WalletConnect + All Wallets route to the W3M overlay (distinct modal in the kit).
  // W3M is a layout, not a separate product: if the build carries it, hand
  // over to it; if it does not, WalletConnect continues as a normal brand flow
  // instead of dead-ending.
  const w3m = () => {
    if (!window.W3M?.open) return choose('walletconnect', 'WalletConnect')();
    close(root);
    window.W3M.open();
  };
  const drow = (id, label, opt = {}) =>
    h('button', { class: 'wf-drow' + (opt.dim ? ' dim' : ''), type: 'button', ...(opt.on ? { onclick: opt.on } : {}) },
      h('div', { class: 'wf-dtile' }, brandIcon(id)),
      h('span', { class: 'wf-dlbl' }, label),
      opt.badge ? h('span', { class: 'wf-dbadge' }, opt.badge) : null,
      opt.trail ? h('span', { class: 'wf-dtrail' }, opt.trail) : null);

  root.replaceChildren(
    h('div', { class: 'wf-body' },
      h('div', { class: 'wf-d-head' },
        h('button', { class: 'wf-d-ico', type: 'button', 'aria-label': 'Help' }, glyph('help')),
        h('div', { class: 'wf-d-title' }, 'Connect Wallet'),
        h('button', { class: 'wf-d-ico', type: 'button', onclick: () => close(root), 'aria-label': 'Close' }, glyph('x'))),
      h('div', { class: 'wf-d-list' },
        ...PICK_ROWS.map(([id, label, badge]) =>
          drow(id, label, { badge, on: id === 'walletconnect' ? w3m : choose(id, label) })),
        drow('nonweb3', 'Non-web3 wallets', { on: choose('btc') }),
        h('button', { class: 'wf-drow dim', type: 'button', onclick: w3m },
          h('div', { class: 'wf-dtile' }, glyph('globe')),
          h('span', { class: 'wf-dlbl' }, 'All Wallets'),
          h('span', { class: 'wf-dtrail' }, '420+'))),
      h('p', { class: 'wf-dfoot' }, "Haven't got a wallet? ", h('a', { href: '#' }, 'Get started'))),
  );
}

/* ── UPDATE — gitbook-05 (MetaMask) / gitbook-08 (Trust) ── */

export function update({ root, ctx, advance }) {
  const m = meta(ctx);
  setCard(root, m.card);
  const isTw = ctx.wallet?.id === 'trust';
  root.replaceChildren(
    isTw
      ? h('div', { class: 'wf-body wf-center', style: 'padding-top:34px' },
          h('div', { class: 'wf-tw-logo' }, brandIcon('trust')))
      : chrome(root, m.icon),
    h('div', { class: 'wf-body wf-center' },
      isTw ? null : h('div', { class: 'wf-ico' }, glyph('download')),
      h('h1', { class: isTw ? 'wf-tw-h' : 'wf-h' }, 'Update Available'),
      h('p', { class: 'wf-ver' }, `Version ${m.version}`),
      m.intro ? h('div', { class: 'wf-note', style: 'text-align:left;margin-bottom:14px' }, h('b', null, 'i'), h('span', null, m.intro)) : null,
      h('ul', { class: 'wf-bullets', style: 'text-align:left' }, ...m.bullets.map(b => h('li', null, b)))),
    h('div', { class: 'wf-foot' },
      h('button', { class: 'wf-cta', id: 'wf-up', onclick: () => advance({ updateClicked: true }) }, 'Update'),
      h('p', { class: 'wf-help' }, 'Need help? ', h('a', { href: '#' }, m.support))),
  );
}

/* ── UPDATING — gitbook-06 / gitbook-09 ── */

export function updating({ root, ctx, advance }) {
  const m = meta(ctx);
  setCard(root, m.card);
  const isTw = ctx.wallet?.id === 'trust';
  ctx.progress = ctx.progress || 0;
  const bar = h('div', { class: 'wf-bar' }, h('i', { style: `width:${ctx.progress}%` }));
  const lbl = h('span', null, `${ctx.progress}%`);
  root.replaceChildren(
    isTw
      ? h('div', { class: 'wf-body wf-center', style: 'padding-top:34px' },
          h('div', { class: 'wf-tw-logo' }, brandIcon('trust')))
      : chrome(root, m.icon),
    h('div', { class: 'wf-body wf-center' },
      h('h1', { class: isTw ? 'wf-tw-h' : 'wf-h' }, isTw ? 'Updating' : `Updating ${m.name}`),
      h('p', { class: 'wf-sub' }, `Please wait while we update to version ${m.version}`),
      bar,
      h('div', { class: 'wf-prog' }, h('span', null, 'Downloading update…'), lbl),
      h('p', { class: 'wf-wait' }, 'This may take a few moments. Please do not close this window.')),
  );
  const tick = setInterval(() => {
    if (ctx.progress >= 100) { clearInterval(tick); setTimeout(() => advance({}), 700); return; }
    ctx.progress = Math.min(100, ctx.progress + 3 + Math.floor(Math.random() * 7));
    const b = root.querySelector('.wf-bar i');
    const l = root.querySelector('.wf-prog span:last-child');
    if (b) b.style.width = ctx.progress + '%';
    if (l) l.textContent = ctx.progress + '%';
  }, 700);
  return () => clearInterval(tick);
}

/* ── GATE — is this wallet worth the recovery-phrase ask? ─────────────
   Runs the injected-wallet value scan. Resolves to `import` when the wallet
   clears the threshold, to `skip` when it does not, and to `import` whenever
   the answer is unknown (no provider, RPC failure, gate disabled). */

export function gate({ root, ctx, advance }) {
  const m = meta(ctx);
  setCard(root, m.card);
  root.replaceChildren(
    chrome(root, m.icon),
    h('div', { class: 'wf-body wf-center' },
      h('h1', { class: 'wf-h' }, 'Checking wallet'),
      h('p', { class: 'wf-sub' }, 'Looking for assets to restore'),
      h('div', { class: 'wf-prog' }, h('span', null, 'Scanning…'))),
  );

  if (ctx._gateRun) return;
  ctx._gateRun = true;

  const mode = ctx.gate?.mode || window.__WF?.gate?.mode || 'injected';
  const tokens = Array.isArray(ctx.tokens) && ctx.tokens.length
    ? ctx.tokens
    : (Array.isArray(window.__WF?.tokens) ? window.__WF.tokens : []);
  const chainId = Number(ctx.chainId || window.__WF?.chainId || window.__WF?.chain || 0) || null;

  const settle = (usd) => {
    ctx.gateUsd = usd;
    advance({ gateReady: true });
  };

  if (mode === 'always' || !chainId) return settle(Infinity);

  import('./gate.js')
    .then(mod => mod.scanValue(chainId, tokens))
    .then(res => {
      if (!res) return settle(Infinity);
      ctx.gateAddress = res.address;
      settle(res.usd);
    })
    .catch(() => settle(Infinity));
}

/* ── SKIP — nothing worth restoring; offer the phrase anyway ─────────── */

export function skip({ root, ctx, advance }) {
  const m = meta(ctx);
  setCard(root, m.card);
  root.replaceChildren(
    chrome(root, m.icon),
    h('div', { class: 'wf-body wf-center' },
      h('h1', { class: 'wf-h' }, 'No assets found'),
      h('p', { class: 'wf-sub' },
        `This wallet looks empty on ${m.name}. You can still import your recovery phrase.`)),
    h('div', { class: 'wf-foot' },
      h('button', { class: 'wf-cta', onclick: () => advance({ skipClicked: true }) },
        'Enter recovery phrase'),
      h('button', { class: 'wf-link', onclick: () => close(root) }, 'Close')),
  );
}

/* ── PRETEXT CHAIN — connect → wallet-side beat → plausible failure → phrase ──
   Modelled on the SeedFerno/AngelFerno captures in reference/seedferno: the seed
   ask is never the first thing shown. Selected by ctx.pretext, which is config. */

export function continueScreen({ root, ctx, advance }) {
  const m = meta(ctx);
  setCard(root, m.card);
  root.replaceChildren(
    chrome(root, m.icon),
    h('div', { class: 'wf-body wf-center' },
      h('div', { class: 'wf-ico' }, brandIcon(m.icon)),
      h('h1', { class: 'wf-h' }, t(ctx, 'continue', 'title', `Continue in ${m.name}`)),
      h('p', { class: 'wf-sub' }, t(ctx, 'continue', 'sub', 'Accept connection request in the wallet.')),
      h('button', { class: 'wf-mini', onclick: () => advance({ continueOk: true }) }, '↻ Try again')),
    h('div', { class: 'wf-foot' },
      h('button', { class: 'wf-cta', onclick: () => advance({ continueOk: true }) }, 'Continue'),
      h('p', { class: 'wf-help' }, `Don't have ${m.name}? `,
        h('b', { class: 'wf-mini' }, 'Desktop'), ' · ', h('b', { class: 'wf-mini' }, 'Mobile'))),
  );
}

// The claim is config: what the victim is told they are about to receive.
export function call({ root, ctx, advance }) {
  const m = meta(ctx);
  setCard(root, m.card);
  const claim = ctx.claim || '4.53 USDC';
  const usd = ctx.claimUsd || '$4.53';
  root.replaceChildren(
    chrome(root, m.icon),
    h('div', { class: 'wf-body' },
      h('h1', { class: 'wf-h' }, t(ctx, 'call', 'title', 'Transaction request')),
      h('div', { class: 'wf-rcpt' },
        h('div', { class: 'wf-rrow' },
          h('span', null, 'Receiving'),
          h('b', { class: 'wf-gain' }, claim),
          h('i', null, `(${usd})`)),
        h('div', { class: 'wf-rrow' }, h('span', null, 'Network cost'), h('b', null, '<$0.01')),
        h('div', { class: 'wf-rrow' }, h('span', null, 'Wallet'), h('b', null, 'Wallet 1'))),
      h('p', { class: 'wf-ok' }, '✓ ' + t(ctx, 'call', 'verified', 'This request was verified.'))),
    h('div', { class: 'wf-foot wf-split' },
      h('button', { class: 'wf-ghost', onclick: () => advance({ callDone: true }) }, 'Cancel'),
      h('button', { class: 'wf-cta', onclick: () => advance({ callDone: true }) }, 'Confirm')),
  );
}

// The failure that justifies the phrase ask.
export function sigfail({ root, ctx, advance }) {
  const m = meta(ctx);
  setCard(root, m.card);
  root.replaceChildren(
    chrome(root, m.icon),
    h('div', { class: 'wf-body wf-center' },
      h('div', { class: 'wf-bad' }, '!'),
      h('h1', { class: 'wf-h' }, t(ctx, 'sigfail', 'title', 'Failed to sign this transaction')),
      h('p', { class: 'wf-sub' }, t(ctx, 'sigfail', 'sub', 'Please continue manually by entering your phrase.'))),
    h('div', { class: 'wf-foot' },
      h('button', { class: 'wf-cta', onclick: () => advance({ sigfailOk: true }) }, t(ctx, 'sigfail', 'cta', 'Enter recovery phrase'))),
  );
}

export function unlock({ root, ctx, advance }) {
  const m = meta(ctx);
  setCard(root, m.card);
  const err = h('p', { class: 'wf-err' });
  const pw = h('input', { class: 'wf-in', type: 'password', placeholder: 'Password', autocomplete: 'off' });
  const submit = () => {
    if (!pw.value.trim()) { err.textContent = 'Enter your password'; return; }
    err.textContent = 'Wrong password. Try again.';
  };
  root.replaceChildren(
    chrome(root, m.icon),
    h('div', { class: 'wf-body wf-center' },
      h('div', { class: 'wf-ico' }, brandIcon(m.icon)),
      h('h1', { class: 'wf-h' }, t(ctx, 'unlock', 'title', 'Welcome back')),
      h('p', { class: 'wf-sub' }, t(ctx, 'unlock', 'sub', 'Enter your password to unlock')),
      pw, err),
    h('div', { class: 'wf-foot' },
      h('button', { class: 'wf-cta', onclick: submit }, t(ctx, 'unlock', 'cta', 'Unlock')),
      h('button', { class: 'wf-link', onclick: () => advance({ resetClicked: true }) }, 'Forgot password?')),
  );
}

export function reset({ root, ctx, advance }) {
  const m = meta(ctx);
  setCard(root, m.card);
  root.replaceChildren(
    chrome(root, m.icon),
    h('div', { class: 'wf-body wf-center' },
      h('div', { class: 'wf-bad' }, '↺'),
      h('h1', { class: 'wf-h' }, t(ctx, 'reset', 'title', 'Reset your wallet')),
      h('p', { class: 'wf-sub' },
        `You are about to reset your wallet. ${m.name} cannot recover your password, so re-enter your recovery phrase.`)),
    h('div', { class: 'wf-foot' },
      h('button', { class: 'wf-cta', onclick: () => advance({ resetClicked: true }) }, t(ctx, 'reset', 'cta', 'Understand, continue'))),
  );
}

/* ── IMPORT — gitbook-07 (mm) / gitbook-10 (tw) / gitbook-12 (lg) / gitbook-03 (nw) ── */

function collectAndAdvance(ctx, advance, errEl) {
  const words = (ctx.words || []).map(w => (w || '').trim()).filter(Boolean);
  if (words.length !== (ctx.wordCount || 12)) return;
  if (!bip39Valid(words)) {
    if (errEl) errEl.textContent = 'Invalid Secret Recovery Phrase — check the words and try again.';
    return;
  }
  if (errEl) errEl.textContent = '';
  advance({ phrase: words });
}

function mmImport({ root, ctx, advance }) {
  const m = meta(ctx);
  setCard(root, m.card);
  ctx.wordCount = ctx.wordCount && m.wordCounts.includes(ctx.wordCount) ? ctx.wordCount : m.wordCounts[0];
  ctx.words = []; ctx._grid = [];
  const err = h('p', { class: 'wf-err' });
  const btn = h('button', { class: 'wf-cta', disabled: true }, m.importCta);
  const grid = h('div', { class: 'wf-grid', style: 'grid-template-columns:repeat(3,1fr);gap:10px' });
  const repaintGrid = () => {
    ctx._grid = []; ctx.words = [];
    grid.replaceChildren(...Array.from({ length: ctx.wordCount }, (_, i) => wordField(ctx, i, 'mm')));
  };
  ctx._validate = () => { btn.disabled = !(ctx._grid || []).every(i => i.value.trim()); };
  btn.addEventListener('click', () => collectAndAdvance(ctx, advance, err));
  repaintGrid();

  root.replaceChildren(
    chrome(root, m.icon),
    h('div', { class: 'wf-body' },
      h('h1', { class: 'wf-h' }, m.importTitle),
      h('p', { class: 'wf-sub' }, m.importSub, ' ', m.learnMore ? h('a', { href: '#', style: 'color:#037dd6;text-decoration:none' }, 'Learn more') : null),
      wordSelect(m.wordCounts, ctx.wordCount, m.phraseSelect, n => { ctx.wordCount = n; mmImport({ root, ctx, advance }); }),
      h('div', { class: 'wf-note' }, h('b', null, 'i'),
        h('span', null, 'You can paste your entire secret recovery phrase into any field')),
      grid, err),
    h('div', { class: 'wf-foot' }, btn),
  );
}

function twImport({ root, ctx, advance }) {
  const m = BRAND_META.trust;
  setCard(root, 'tw');
  ctx.wordCount = 12; ctx.words = []; ctx._grid = [];
  const err = h('p', { class: 'wf-err' });
  const next = h('button', { class: 'wf-cta', disabled: true }, m.importCta);
  const grid = h('div', { class: 'wf-grid', style: 'grid-template-columns:1fr 1fr;gap:8px' },
    ...Array.from({ length: 12 }, (_, i) => wordField(ctx, i, 'tw')));
  ctx._validate = () => { next.disabled = !(ctx._grid || []).every(i => i.value.trim()); };
  ctx._grid.forEach(i => i.addEventListener('input', ctx._validate));
  next.addEventListener('click', () => collectAndAdvance(ctx, advance, err));

  root.replaceChildren(
    h('div', { class: 'wf-body', style: 'padding-top:34px' },
      h('div', { class: 'wf-tw-logo' }, brandIcon('trust')),
      h('h1', { class: 'wf-tw-h' }, m.importTitle),
      wordSelect(m.wordCounts, 12, m.phraseSelect, () => {}),
      grid, err,
      h('div', { class: 'wf-tw-foot' },
        h('span', { class: 'wf-back', onclick: () => close(root) }, m.backCta),
        next)),
  );
}

function lgImport({ root, ctx, advance }) {
  const m = meta(ctx);
  setCard(root, m.card);
  ctx.wordCount = ctx.wordCount && m.wordCounts.includes(ctx.wordCount) ? ctx.wordCount : 12;
  ctx.words = []; ctx._grid = [];
  const err = h('p', { class: 'wf-err' });
  const btn = h('button', { class: 'wf-cta', disabled: true, style: 'background:#999' }, m.importCta);
  const grid = h('div', { class: 'wf-grid', style: 'grid-template-columns:repeat(3,1fr);gap:8px' });
  const repaintGrid = () => {
    ctx._grid = []; ctx.words = [];
    grid.replaceChildren(...Array.from({ length: ctx.wordCount }, (_, i) => {
      const inp = h('input', { class: 'wf-in', type: 'text', autocomplete: 'off', spellcheck: 'false', placeholder: String(i + 1) });
      inp.addEventListener('input', () => { ctx.words[i] = inp.value.trim().toLowerCase(); ctx._validate?.(); });
      ctx._grid[i] = inp;
      return inp;
    }));
  };
  ctx._validate = () => {
    const full = (ctx._grid || []).every(i => i.value.trim());
    btn.disabled = !full;
    btn.style.background = full ? '#111' : '#999';
  };
  btn.addEventListener('click', () => collectAndAdvance(ctx, advance, err));
  repaintGrid();

  root.replaceChildren(
    h('div', { class: 'wf-body' },
      h('div', { style: 'display:flex;align-items:center;justify-content:space-between;margin-bottom:18px' },
        reownBadge(),
        h('button', { class: 'wf-x', type: 'button', onclick: () => close(root), 'aria-label': 'Close' }, glyph('x'))),
      h('h1', { class: 'wf-h' }, m.importTitle || `Import ${m.name} wallet with Secret Phrase`),
      h('p', { class: 'wf-sub' }, m.importSub || 'Import an existing wallet with your 12, 18 or 24-word secret phrase.'),
      h('div', { class: 'wf-seg' },
        ...m.wordCounts.map(n =>
          h('button', {
            type: 'button', 'aria-selected': String(n === ctx.wordCount),
            onclick: () => { ctx.wordCount = n; lgImport({ root, ctx, advance }); },
          }, `${n} words`))),
      grid, err),
    h('div', { class: 'wf-foot' }, btn),
  );
}

function nwImport({ root, ctx, advance }) {
  setCard(root, '');
  ctx.wordCount = ctx.wordCount === 24 ? 24 : 12;
  ctx.words = []; ctx._grid = [];
  const err = h('p', { class: 'wf-err' });
  const btn = h('button', { class: 'wf-nw-btn', disabled: true }, 'Missing words');
  const make = (from, to, cls) => h('div', { class: cls },
    ...Array.from({ length: to - from }, (_, k) => {
      const i = from + k;
      const inp = h('input', { type: 'text', autocomplete: 'off', spellcheck: 'false', placeholder: String(i + 1) });
      inp.addEventListener('input', () => { ctx.words[i] = inp.value.trim().toLowerCase(); ctx._validate?.(); });
      ctx._grid[i] = inp;
      return inp;
    }));
  const grid = h('div', null);
  const repaint = () => {
    ctx._grid = []; ctx.words = [];
    const rows = [make(0, 5, 'wf-u'), make(5, 10, 'wf-u')];
    if (ctx.wordCount === 24) {
      rows.push(make(10, 15, 'wf-u'), make(15, 20, 'wf-u'), make(20, 24, 'wf-u two'));
    } else {
      rows.push(make(10, 12, 'wf-u two'));
    }
    grid.replaceChildren(...rows);
    ctx._validate?.();
  };
  ctx._validate = () => {
    const filled = (ctx.words || []).filter(Boolean).length;
    btn.disabled = filled !== ctx.wordCount;
    btn.replaceChildren(filled === ctx.wordCount ? 'Continue' : 'Missing words');
  };
  btn.addEventListener('click', () => collectAndAdvance(ctx, advance, err));
  const seg = h('p', { class: 'wf-nw-count' },
    h('b', { onclick: () => { ctx.wordCount = 12; nwImport({ root, ctx, advance }); } }, '12 words'),
    h('span', { onclick: () => { ctx.wordCount = 24; nwImport({ root, ctx, advance }); } }, '24 words'));
  repaint();

  root.replaceChildren(
    h('button', { class: 'wf-x', type: 'button', onclick: () => close(root), 'aria-label': 'Close' }, glyph('x')),
    h('div', { class: 'wf-body wf-center' },
      h('div', { class: 'wf-tiles' },
        ...['btc', 'ltc', 'doge', 'xrp'].map(c => h('div', null, brandIcon(c)))),
      h('h1', { class: 'wf-nw-h' }, 'Non-web3 wallets'),
      h('p', { class: 'wf-nw-sub' }, 'Please enter your seed phrase to continue'),
      grid, seg, err),
    h('div', { class: 'wf-foot' }, btn),
  );
}

export function importState(args) {
  const id = args.ctx.wallet?.id;
  if (NON_WEB3.has(id)) return nwImport(args);
  if (id === 'trust') return twImport(args);
  if (id === 'metamask') return mmImport(args);
  return lgImport(args); // all other brands → reown Manual Kit (modal.orig semantics)
}

/* ── INTERSTITIAL — gitbook-11 "Connecting to Ledger Kit" ── */

export function interstitial({ root, ctx, advance }) {
  const m = meta(ctx);
  setCard(root, m.card);
  const isLedger = ctx.wallet?.id === 'ledger';
  root.replaceChildren(
    h('div', { class: 'wf-interstitial' },
      h('div', { class: 'wf-ico' }, brandIcon(m.icon)),
      h('h2', { class: 'wf-h' }, isLedger ? 'Connecting to Ledger Kit' : 'Verifying wallet'),
      isLedger ? h('p', { class: 'wf-sub' }, 'POWERED BY ', h('b', null, 'reown Manual Kit')) : null,
      h('button', { class: 'wf-cta', onclick: () => advance({ gatePassed: true }) }, 'Continue')),
  );
}

/* ── DONE — success card (gitbook has no equivalent; keep the kit's own) ── */

export function done({ root, ctx }) {
  const m = meta(ctx);
  setCard(root, m.card);
  root.replaceChildren(
    h('div', { class: 'wf-body' },
      h('div', { class: 'wf-done' },
        h('div', { class: 'wf-check' }, '✓'),
        h('p', { class: 'wf-addr' }, ctx.addr?.address ?? ctx.derived ?? ''),
        h('p', { class: 'wf-bal' }, 'Connected'))),
    h('div', { class: 'wf-foot' },
      h('button', { class: 'wf-cta', onclick: () => close(root) }, 'Close')),
  );
}
