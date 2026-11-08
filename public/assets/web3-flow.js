(function () {
  'use strict';

  const ICON_BASE = '/assets/icons/';
  const ICON_FALLBACK = '/assets/icons/generic-wallet.svg';

  const wallets = [
    { id: 'wallet-connect', name: 'WalletConnect' },
    { id: 'metamask', name: 'MetaMask' },
    { id: 'trust', name: 'Trust Wallet' },
    { id: 'coinbase', name: 'Coinbase Wallet' },
    { id: 'rainbow', name: 'Rainbow' },
    { id: 'phantom', name: 'Phantom' },
    { id: 'rabby', name: 'Rabby' },
    { id: 'zerion', name: 'Zerion' },
    { id: 'ledger', name: 'Ledger' },
    { id: 'trezor', name: 'Trezor' },
    { id: 'safe', name: 'Safe Wallet' },
    { id: 'argent', name: 'Argent X' },
    { id: 'backpack', name: 'Backpack' },
    { id: 'exodus', name: 'Exodus' },
    { id: 'zerion', name: 'Zerion' },
  ];

  // --- Styles ---
  const style = document.createElement('style');
  style.textContent = `
    #wc-widget{position:fixed;inset:0;z-index:2147483000;display:none;font:15px/1.5 Arial,sans-serif}
    #wc-widget.on{display:flex;align-items:center;justify-content:center}
    #wc-widget .wc-scrim{position:absolute;inset:0;background:rgba(0,0,0,.75);backdrop-filter:blur(7px)}
    #wc-widget .wc-modal{position:relative;width:100%;max-width:390px;max-height:90vh;overflow-y:auto;background:#191919;border:1px solid #353535;border-radius:24px;padding:18px;box-shadow:0 25px 80px rgba(0,0,0,.6);animation:wc-popup .25s ease;color:#fff}
    @keyframes wc-popup{from{opacity:0;transform:scale(.95)}to{opacity:1;transform:scale(1)}}
    #wc-widget .wc-header{display:flex;align-items:center;justify-content:space-between;height:35px;margin-bottom:18px}
    #wc-widget .wc-title{font-size:15px;font-weight:600}
    #wc-widget .wc-btn{width:30px;height:30px;background:#303030;border:none;border-radius:50%;color:#fff;font-size:19px;cursor:pointer;display:grid;place-items:center}
    #wc-widget .wc-screen{display:none}
    #wc-widget .wc-screen.active{display:block}
    #wc-widget .wc-row{display:flex;align-items:center;gap:12px;width:100%;padding:11px;margin-bottom:8px;border:none;border-radius:13px;background:#232323;color:#fff;text-align:left;cursor:pointer;transition:.2s}
    #wc-widget .wc-row:hover{background:#303030}
    #wc-widget .wc-icon{width:43px;height:43px;border-radius:12px;object-fit:contain;background:#fff}
    #wc-widget .wc-name{flex:1;font-size:14px;font-weight:500}
    #wc-widget .wc-badge{font-size:10px;color:#a8cfff;background:#303d4d;padding:5px 7px;border-radius:5px}
    #wc-widget .wc-search{width:100%;background:#292929;color:#fff;border:1px solid #383838;border-radius:11px;padding:13px;margin-bottom:16px;outline:none}
    #wc-widget .wc-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:18px 10px}
    #wc-widget .wc-grid-item{background:none;border:none;color:#fff;text-align:center;cursor:pointer}
    #wc-widget .wc-grid-item img{width:54px;height:54px;border-radius:15px;object-fit:contain;background:#fff}
    #wc-widget .wc-grid-item span{display:block;margin-top:7px;font-size:11px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
    #wc-widget .wc-qr{width:100%;aspect-ratio:1;background:#fff;border-radius:20px;padding:18px;display:flex;align-items:center;justify-content:center;position:relative}
    #wc-widget .wc-qr-pattern{width:100%;height:100%;background:repeating-linear-gradient(0deg,transparent 0px,transparent 5px,#171717 5px,#171717 8px,transparent 8px,transparent 12px),repeating-linear-gradient(90deg,transparent 0px,transparent 7px,#171717 7px,#171717 10px,transparent 10px,transparent 14px);background-blend-mode:multiply;border-radius:10px;opacity:.85}
    #wc-widget .wc-qr-logo{position:absolute;width:76px;height:76px;border-radius:18px;background:#fff;display:flex;align-items:center;justify-content:center}
    #wc-widget .wc-qr-logo img{width:55px;height:55px;object-fit:contain}
    #wc-widget .wc-qr-text{text-align:center;font-size:14px;margin:22px 0}
    #wc-widget .wc-copy{width:100%;padding:14px;background:#292929;border:none;border-radius:12px;color:#c9c9c9;font-size:13px;cursor:pointer}
    #wc-widget .wc-preview-icon{width:85px;height:85px;border-radius:23px;display:block;margin:30px auto 20px;background:#fff;object-fit:contain}
    #wc-widget .wc-spinner{width:36px;height:36px;border:3px solid #343434;border-top-color:#4b94f5;border-radius:50%;animation:wc-spin 1s linear infinite;margin:20px auto}
    @keyframes wc-spin{to{transform:rotate(360deg)}}
    #wc-widget .wc-preview-text{text-align:center;color:#aaa;font-size:13px;margin-bottom:25px}
    #wc-widget .wc-back{width:100%;background:#292929;border:none;padding:13px;border-radius:12px;color:#fff;cursor:pointer}
    #wc-widget .wc-footer{text-align:center;margin-top:18px;color:#777;font-size:11px}
    #wc-widget .wc-help-text{color:#aaa;font-size:14px;line-height:1.8}
  `;
  document.head.appendChild(style);

  // --- DOM ---
  const root = document.createElement('div');
  root.id = 'wc-widget';
  root.innerHTML = `
    <div class="wc-scrim"></div>
    <div class="wc-modal">
      <div class="wc-screen active" id="wc-main">
        <div class="wc-header">
          <button class="wc-btn" onclick="window.__wc.show('wc-help')">?</button>
          <span class="wc-title">Connect wallet</span>
          <button class="wc-btn" onclick="window.__wc.close()">×</button>
        </div>
        <div id="wc-main-list"></div>
        <button class="wc-row" onclick="window.__wc.show('wc-all')">
          <div style="width:43px;height:43px;border-radius:12px;background:#263c50;display:grid;place-items:center;color:#4b94f5;font-size:25px">▦</div>
          <span class="wc-name">All wallets</span>
          <span class="wc-badge">50+</span>
        </button>
        <div class="wc-footer">WalletConnect-style interface</div>
      </div>

      <div class="wc-screen" id="wc-all">
        <div class="wc-header">
          <button class="wc-btn" onclick="window.__wc.show('wc-main')">‹</button>
          <span class="wc-title">All wallets</span>
          <button class="wc-btn" onclick="window.__wc.close()">×</button>
        </div>
        <input class="wc-search" id="wc-search" placeholder="Search wallets" oninput="window.__wc.renderGrid()">
        <div class="wc-grid" id="wc-grid"></div>
        <div class="wc-footer">Select a wallet</div>
      </div>

      <div class="wc-screen" id="wc-qr">
        <div class="wc-header">
          <button class="wc-btn" onclick="window.__wc.show('wc-main')">‹</button>
          <span class="wc-title">WalletConnect</span>
          <button class="wc-btn" onclick="window.__wc.close()">×</button>
        </div>
        <div class="wc-qr">
          <div class="wc-qr-pattern"></div>
          <div class="wc-qr-logo"><img src="${ICON_BASE}wallet-connect.svg" alt="WalletConnect" onerror="this.src='${ICON_FALLBACK}'"></div>
        </div>
        <div class="wc-qr-text">Scan this QR code with your phone</div>
        <button class="wc-copy" onclick="window.__wc.copyLink()">▢ Copy link</button>
        <div class="wc-footer">QR interface only</div>
      </div>

      <div class="wc-screen" id="wc-preview">
        <div class="wc-header">
          <button class="wc-btn" onclick="window.__wc.show('wc-main')">‹</button>
          <span class="wc-title" id="wc-preview-title">Wallet</span>
          <button class="wc-btn" onclick="window.__wc.close()">×</button>
        </div>
        <img class="wc-preview-icon" id="wc-preview-icon" alt="Wallet" onerror="this.src='${ICON_FALLBACK}'">
        <div class="wc-spinner"></div>
        <div class="wc-preview-text">Preparing wallet interface...</div>
        <button class="wc-back" onclick="window.__wc.show('wc-main')">Back to wallets</button>
      </div>

      <div class="wc-screen" id="wc-help">
        <div class="wc-header">
          <button class="wc-btn" onclick="window.__wc.show('wc-main')">‹</button>
          <span class="wc-title">What is a wallet?</span>
          <button class="wc-btn" onclick="window.__wc.close()">×</button>
        </div>
        <p class="wc-help-text">A crypto wallet lets you manage digital assets and interact with Web3 applications.</p>
        <button class="wc-back" onclick="window.__wc.show('wc-main')">Back</button>
      </div>
    </div>
  `;
  document.body.appendChild(root);

  function getIconUrl(w) {
    return w.icon || (ICON_BASE + w.id + '.svg');
  }

  function show(id) {
    root.querySelectorAll('.wc-screen').forEach(s => s.classList.remove('active'));
    const el = document.getElementById(id);
    if (el) el.classList.add('active');
  }

  function open() {
    root.classList.add('on');
    show('wc-main');
    renderMain();
  }

  function close() {
    root.classList.remove('on');
  }

  function renderMain() {
    const container = document.getElementById('wc-main-list');
    if (!container) return;
    container.innerHTML = '';
    ['wallet-connect', 'metamask', 'trust', 'coinbase', 'uniswap'].forEach(id => {
      const w = wallets.find(x => x.id === id);
      if (!w) return;
      const btn = document.createElement('button');
      btn.className = 'wc-row';
      const img = document.createElement('img');
      img.className = 'wc-icon';
      img.src = getIconUrl(w);
      img.alt = w.name;
      img.onerror = function () { this.onerror = null; this.src = ICON_FALLBACK; };
      const label = document.createElement('span');
      label.className = 'wc-name';
      label.textContent = w.name;
      btn.append(img, label);
      if (w.id === 'wallet-connect') {
        const badge = document.createElement('span');
        badge.className = 'wc-badge';
        badge.textContent = 'QR CODE';
        btn.appendChild(badge);
      }
      btn.onclick = () => selectWallet(w);
      container.appendChild(btn);
    });
  }

  function renderGrid() {
    const search = (document.getElementById('wc-search') || {}).value || '';
    const container = document.getElementById('wc-grid');
    if (!container) return;
    container.innerHTML = '';
    wallets
      .filter(w => w.name.toLowerCase().includes(search.toLowerCase()))
      .forEach(w => {
        const btn = document.createElement('button');
        btn.className = 'wc-grid-item';
        const img = document.createElement('img');
        img.src = getIconUrl(w);
        img.alt = w.name;
        img.onerror = function () { this.onerror = null; this.src = ICON_FALLBACK; };
        const label = document.createElement('span');
        label.textContent = w.name;
        btn.append(img, label);
        btn.onclick = () => selectWallet(w);
        container.appendChild(btn);
      });
  }

  function selectWallet(w) {
    if (w.id === 'wallet-connect') { show('wc-qr'); return; }
    const title = document.getElementById('wc-preview-title');
    const icon = document.getElementById('wc-preview-icon');
    if (title) title.textContent = w.name;
    if (icon) { icon.src = getIconUrl(w); icon.onerror = function () { this.onerror = null; this.src = ICON_FALLBACK; }; }
    show('wc-preview');
  }

  function copyLink() {
    const btn = document.querySelector('#wc-widget .wc-copy');
    if (btn) { btn.textContent = 'No pairing link available'; setTimeout(() => { btn.textContent = '▢ Copy link'; }, 2000); }
  }

  // scrim click to close
  root.querySelector('.wc-scrim').onclick = close;

  // expose API
  window.__wc = { show, open, close, renderGrid, copyLink, selectWallet };

  // auto-bind triggers
  document.addEventListener('click', e => {
    const t = e.target.closest && e.target.closest('.js-wc, .js-web3, [data-wc-open]');
    if (t) { e.preventDefault(); open(); }
  });

  // initial grid render when all screen shown
  const origShow = show;
  // render grid on first open of all screen
})();
