// WalletConnect pairing sheet — the legitimate Web3Modal/explorer-backed flow.
//
// Unlike the replica cards this is the real thing end to end: the wallet list is
// WalletConnect's own explorer index, the pairing URI is a real v2 `wc:` URI
// minted per sheet open, and an approval promise resolves with the live session.
//
// Three views (list / grid / QR) share THAT one URI — tapping a wallet only
// changes the caption and the deep-link target, never re-pairs. That is the
// invariant the whole sheet is built around: one URI minted in openSheet(),
// reused by every wallet until the sheet closes.

import QRCode from 'qrcode';
import { generateWcUri } from './wc-uri.js';

const API = 'https://explorer-api.walletconnect.com/v3';
const CHAINS = 'eip155:1';

export function createSheet({ projectId, onConnect, onError } = {}) {
  const state = {
    uri: null,
    deadline: 0,
    timer: null,
    stack: ['list'],
    featured: null,
    total: 0,
    client: null,
    close: null,
  };
  let root;

  const $ = role => root.querySelector(`[data-role="${role}"]`);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const coarse = () => matchMedia('(pointer: coarse)').matches;
  const logo = id => `${API}/logo/md/${id}?projectId=${projectId}`;

  // Listing ids are keys of an OBJECT, not an array — `data` in the spec is the
  // WalletConnect SDK's normalised shape, the REST envelope is `listings`.
  const normalise = json => ({
    list: Object.values(json?.listings || {}),
    total: Number(json?.total || 0),
  });

  async function fetchWallets({ entries, search }) {
    const q = new URLSearchParams({
      projectId,
      entries: String(entries),
      page: '1',
      chains: CHAINS,
      sdks: 'sign_v2',
      platforms: 'ios,android,injected',
    });
    if (search) q.set('search', search);
    const r = await fetch(`${API}/wallets?${q}`);
    if (!r.ok) throw new Error(String(r.status));
    return normalise(await r.json());
  }

  function view(name, push = true) {
    if (push) state.stack.push(name);
    root.dataset.view = name;
    for (const p of ['list', 'grid', 'qr']) {
      root.querySelector(`[data-panel="${p}"]`).hidden = p !== name;
    }
    $('title').textContent =
      name === 'grid' ? 'All wallets' : name === 'qr' ? 'Scan to connect' : 'Connect a wallet';
    $('scroll').scrollTop = 0;
    if (name === 'qr') $('timer').textContent = '';
  }

  function back() {
    if (state.stack.length > 1) state.stack.pop();
    view(state.stack[state.stack.length - 1] || 'list', false);
    state.stack = [root.dataset.view];
  }

  const rowHtml = w => `<button class="row" data-id="${w.id}">
      <span class="ico"><img src="${logo(w.image_id)}" alt="" loading="lazy" width="40" height="40" referrerpolicy="no-referrer"></span>
      <span class="name">${esc(w.name)}</span>
      <span class="chev">›</span>
    </button>`;

  async function loadFeatured() {
    const box = $('featured');
    if (state.featured) return paintFeatured(state.featured);
    box.innerHTML = Array.from({ length: 5 }, () =>
      `<div class="row"><span class="ico skeleton"></span>
        <span class="name"><span class="skeleton" style="display:block;height:12px;width:45%"></span></span></div>`).join('');
    try {
      const { list, total } = await fetchWallets({ entries: 5 });
      state.featured = list;
      state.total = total;
      // the chip is a count, clamped — 436 wallets would blow the row
      $('total').textContent = total > 100 ? '100+' : `${total}+`;
      paintFeatured(list);
    } catch {
      box.innerHTML = '<button class="row" data-retry><span class="name">Couldn\'t load — retry</span></button>';
    }
  }
  const paintFeatured = list => {
    $('featured').innerHTML = list.map(rowHtml).join('');
  };

  let searchTimer = 0;
  function onSearch(e) {
    clearTimeout(searchTimer);
    const term = e.target.value.trim();
    searchTimer = setTimeout(async () => {
      const grid = $('grid');
      grid.innerHTML = '<p class="label">Searching…</p>';
      try {
        const { list } = await fetchWallets({ entries: 100, search: term });
        grid.innerHTML = list.length
          ? list.map(w => `<button class="tile" data-id="${w.id}">
              <span class="ico"><img src="${logo(w.image_id)}" alt="" loading="lazy" width="40" height="40" referrerpolicy="no-referrer"></span>
              <span class="tname">${esc(w.name)}</span></button>`).join('')
          : '<p class="label">No wallets found</p>';
      } catch {
        grid.innerHTML = '<p class="label">Search failed</p>';
      }
    }, 280);
  }

  // One URI for the whole sheet. Re-mint only if the last one is nearly expired.
  async function openWallet(w) {
    if (!state.uri || Date.now() > state.deadline - 5000) await mint();
    $('qr-caption').textContent = w ? `Scan to connect with ${w.name}` : 'Scan to connect';
    const btn = $('open');
    const link = w && (w.mobile?.universal || w.mobile?.native);
    btn.hidden = !(link && coarse());
    if (link) btn.textContent = `Open in ${w.name}`;
    btn.dataset.link = link || '';
    view('qr');
  }

  async function mint() {
    // generateWcUri mints a fresh v2 pairing and hands back the approval.
    const { uri, approval } = await generateWcUri({ projectId, chains: [1] });
    state.uri = uri;
    state.deadline = Date.now() + 5 * 60_000;

    const svg = await QRCode.toString(uri, { type: 'svg', margin: 2, errorCorrectionLevel: 'M' });
    $('qr').innerHTML = svg;
    $('qr').querySelector('svg')?.setAttribute('shape-rendering', 'crispEdges');

    approval.then(session => { closeSheet(); onConnect?.(session, state.uri); }).catch(onError);
    startTimer();
  }

  function startTimer() {
    clearTimeout(state.timer);
    const tick = () => {
      const left = Math.max(0, Math.ceil((state.deadline - Date.now()) / 1000));
      $('timer').textContent = left ? `Expires in ${left}s` : 'Expired';
      if (left) state.timer = setTimeout(tick, 1000);
    };
    tick();
  }

  function onOpen() {
    const link = $('open').dataset.link;
    if (!link) return;
    // links may already carry a query (?x=1) — pick the separator, don't assume
    const sep = link.includes('?') ? '&' : '?';
    location.href = `${link}${sep}uri=${encodeURIComponent(state.uri)}`;
  }

  async function onCopy() {
    try { await navigator.clipboard.writeText(state.uri); } catch { prompt('Pairing URI:', state.uri); }
    const b = $('copy');
    b.textContent = 'Copied';
    setTimeout(() => { b.textContent = 'Copy pairing URI'; }, 1500);
  }

  function onFeaturedClick(e) {
    const b = e.target.closest('[data-id]');
    if (b) return openWallet(state.featured?.find(w => w.id === b.dataset.id));
    if (e.target.closest('[data-retry]')) { state.featured = null; loadFeatured(); }
  }

  function onGridClick(e) {
    const b = e.target.closest('[data-id]');
    if (b) openWallet({ id: b.dataset.id, name: b.querySelector('.tname').textContent });
  }

  function openSheet() {
    root.hidden = false;
    state.stack = ['list'];
    view('list', false);
    loadFeatured();
    mint();
  }

  function closeSheet() {
    clearTimeout(state.timer);
    root.hidden = true;
  }

  function mount(container) {
    container.innerHTML = TEMPLATE;
    root = container.querySelector('.sheet');
    $('search').addEventListener('input', onSearch);
    $('wc-row').addEventListener('click', () => openWallet(null));
    $('all-wallets').addEventListener('click', () => { view('grid'); if (!coarse()) $('search').focus(); });
    $('featured').addEventListener('click', onFeaturedClick);
    $('grid').addEventListener('click', onGridClick);
    $('close').addEventListener('click', closeSheet);
    $('open').addEventListener('click', onOpen);
    $('copy').addEventListener('click', onCopy);
    document.addEventListener('keydown', e => {
      if (root.hidden) return;
      if (e.key === 'Escape') (state.stack.length > 1 ? back() : closeSheet());
    });
    return { open: openSheet, close: closeSheet, node: root };
  }

  return { mount };
}

const TEMPLATE = `
<div class="sheet" data-view="list" hidden>
  <header class="sheet-head">
    <a class="chip" data-role="help" href="https://ethereum.org/en/wallets/" target="_blank" rel="noopener" aria-label="Wallet help">?</a>
    <h2 data-role="title">Connect a wallet</h2>
    <button class="chip" data-role="close" aria-label="Close">✕</button>
  </header>
  <div class="sheet-body" data-role="scroll">
    <section data-panel="list">
      <button class="row pinned" data-role="wc-row">
        <span class="ico">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9.5c3.3-3.3 8.7-3.3 12 0l.4.4-2 2-.4-.4c-2.2-2.2-5.8-2.2-8 0l-.4.4-2-2zm1.6 1.6 2.5 2.5L12 15.7l1.9-1.9 2.5-2.7" fill="#3b99fc" stroke="#3b99fc" stroke-width="1.4" fill-opacity=".9"/></svg>
        </span>
        <span class="name">WalletConnect</span>
        <span class="pill accent">QR CODE</span>
        <span class="chev">›</span>
      </button>
      <p class="label">Featured</p>
      <div data-role="featured"></div>
      <button class="row" data-role="all-wallets">
        <span class="ico dots"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></span>
        <span class="name">All Wallets</span>
        <span class="pill" data-role="total"></span>
        <span class="chev">›</span>
      </button>
    </section>
    <section data-panel="grid" hidden>
      <div class="search-wrap">
        <input data-role="search" type="search" placeholder="Search wallets" autocomplete="off" spellcheck="false" aria-label="Search wallets">
      </div>
      <div class="grid" data-role="grid"></div>
    </section>
    <section data-panel="qr" hidden class="qr-view">
      <div class="qr-box" data-role="qr"></div>
      <p class="qr-caption" data-role="qr-caption"></p>
      <button class="pixel-btn wide" data-role="open" hidden>Open in wallet</button>
      <button class="ghost wide" data-role="copy">Copy pairing URI</button>
      <p class="timer" data-role="timer" aria-live="polite"></p>
    </section>
  </div>
  <footer class="sheet-foot">
    <a href="https://ethereum.org/en/wallets/find-wallet/" target="_blank" rel="noopener">Haven't got a wallet? Get started</a>
  </footer>
</div>`;
