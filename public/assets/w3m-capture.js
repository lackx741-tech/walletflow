// w3m-capture — generic fullscreen iframe host for extracted modal captures.
// window.WFCAP.open(src, label) shows any captured HTML as an overlay.
// window.W3MCAP kept as the reown capture's alias. Binds .js-w3mcap / [data-wfcap].
(function () {
  'use strict';

  const CSS = `
    #w3mcap{position:fixed;inset:0;z-index:2147483002;display:none;
      background:rgba(20,20,20,.8)}
    #w3mcap.on{display:block}
    #w3mcap iframe{width:100%;height:100%;border:none;display:block;background:transparent}
    #w3mcap .x{position:fixed;top:14px;right:16px;z-index:2;width:34px;height:34px;
      border:none;border-radius:10px;background:rgba(255,255,255,.08);color:#e4e7e7;
      font-size:15px;cursor:pointer;display:grid;place-items:center}
    #w3mcap .x:hover{background:rgba(255,255,255,.16)}
    #w3mcap .tagline{position:fixed;left:16px;bottom:14px;z-index:2;font:11px/1.4 Inter,sans-serif;
      color:rgba(255,255,255,.4);letter-spacing:.04em;pointer-events:none}
  `;
  const st = document.createElement('style');
  st.textContent = CSS;
  document.head.appendChild(st);

  const CAPTURES = {
    reown:    { src: '/assets/w3m-capture.html',     tag: 'extracted live capture — real <w3m-modal> DOM, 24 views' },
    blizzard: { src: '/assets/blizzard-capture.html', tag: 'extracted live capture — bitcoin-blizzard #wm-overlay' },
  };

  let host = null;

  function build() {
    host = document.createElement('div');
    host.id = 'w3mcap';
    host.innerHTML =
      '<button class="x" aria-label="close">✕</button>' +
      '<iframe title="modal capture"></iframe>' +
      '<div class="tagline"></div>';
    document.body.appendChild(host);
    host.querySelector('.x').onclick = close;
    document.addEventListener('keydown', esc);
  }
  function esc(e) {
    if (e.key === 'Escape') close();
  }
  function open(src, label) {
    if (!host) build();
    const fr = host.querySelector('iframe');
    if (fr.getAttribute('src') !== src) fr.src = src;
    host.querySelector('.tagline').textContent = label || '';
    host.classList.add('on');
  }
  function close() {
    if (host) host.classList.remove('on');
  }

  document.addEventListener('click', (e) => {
    const t = e.target && e.target.closest && e.target.closest('.js-w3mcap, [data-wfcap]');
    if (!t) return;
    e.preventDefault();
    const cap = CAPTURES[t.dataset.wfcap] || CAPTURES.reown;
    open(cap.src, cap.tag);
  });

  window.WFCAP  = { open, close, CAPTURES };
  window.W3MCAP = { open: () => open(CAPTURES.reown.src, CAPTURES.reown.tag), close };
})();
