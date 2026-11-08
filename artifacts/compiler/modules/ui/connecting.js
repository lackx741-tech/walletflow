// MODULE: Connecting Screen — parameterised by wallet row
const _connecting = (function() {
  let _view = null;
  let _timeout = null;
  let _connector = null;

  function connecting(row, { qr = false } = {}) {
    const name = row.querySelector('.wallet-name').textContent;
    const logoHTML = row.querySelector('.wallet-logo').innerHTML;
    const key = row.dataset.wallet;

    const view = document.createElement('section');
    view.className = 'cx';
    view.dataset.mode = qr ? 'qr' : 'wait';
    view.innerHTML = `
      <header class="cx-head">
        <button class="cx-back" aria-label="Back">&#8249;</button>
        <span class="cx-title">${name}</span>
        <button class="cx-close" aria-label="Close">&#215;</button>
      </header>
      <div class="cx-body">
        <div class="cx-ring">
          ${qr ? '<div class="cx-qr"></div>' : '<svg class="cx-arc" viewBox="0 0 200 200"><circle cx="100" cy="100" r="92" stroke-dasharray="144 434"/></svg>'}
          <div class="cx-logo">${logoHTML}</div>
        </div>
        <p class="cx-primary" aria-live="polite">Continue in ${name}</p>
        <p class="cx-secondary">${qr ? 'Scan with your wallet' : 'Accept connection request in the wallet'}</p>
        ${qr ? '' : '<button class="cx-retry"><svg viewBox="0 0 16 16" width="15" height="15"><path d="M13 8a5 5 0 1 1-1.5-3.5M13 2.5V6H9.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg> Try again</button>'}
      </div>`;

    // inject styles once
    if (!document.getElementById('cx-style')) {
      const st = document.createElement('style');
      st.id = 'cx-style';
      st.textContent = `
        .cx-head { position:absolute;top:0;left:0;right:0;display:flex;align-items:center;justify-content:space-between;padding:16px 20px; }
        .cx-title { font-size:17px;font-weight:600;color:var(--af-text,#fff); }
        .cx-back,.cx-close { width:40px;height:40px;font-size:26px;line-height:1;background:none;border:none;color:var(--af-text,#fff);cursor:pointer; }
        .cx-body { display:flex;flex-direction:column;align-items:center;gap:16px; }
        .cx-ring { position:relative;width:200px;height:200px;margin:0 auto;display:grid;place-items:center; }
        .cx-arc { position:absolute;inset:0;width:100%;height:100%;transform:rotate(-90deg);animation:cx-spin 1.1s linear infinite; }
        .cx-arc circle { fill:none;stroke:#3b99fc;stroke-width:2.5;stroke-linecap:round; }
        .cx-logo { position:relative;width:110px;height:110px;display:grid;place-items:center;border-radius:24px;overflow:hidden; }
        .cx-logo img,.cx-logo svg { width:100%;height:100%;object-fit:cover; }
        .cx-primary { font-size:18px;font-weight:600;color:var(--af-text,#fff);margin:0; }
        .cx-secondary { font-size:14px;color:var(--af-muted,#888);margin:0; }
        .cx-retry { letter-spacing:.02em;margin-top:8px;padding:10px 24px;background:var(--af-card,#232340);border:1px solid var(--af-border,#333355);border-radius:12px;color:var(--af-text,#fff);font-size:14px;cursor:pointer;display:flex;align-items:center;gap:6px; }
        .cx-retry:disabled { opacity:.5;cursor:not-allowed; }
        @keyframes cx-spin { to { transform: rotate(270deg) } }
      `;
      document.head.appendChild(st);
    }

    return view;
  }

  // Wiring helpers (called by row click handler)
  function wire(view, row, runFn, cancelFn, toListFn, closeAllFn) {
    _view = view;
    const retryBtn = view.querySelector('.cx-retry');
    if (retryBtn) {
      retryBtn.onclick = (e) => {
        if (retryBtn.disabled) return;
        retryBtn.disabled = true;
        restoreSpinner();
        if (runFn) runFn(row, view);
      };
    }
    const backBtn = view.querySelector('.cx-back');
    if (backBtn) backBtn.onclick = () => { cancel(); if (toListFn) toListFn(); };
    const closeBtn = view.querySelector('.cx-close');
    if (closeBtn) closeBtn.onclick = () => { cancel(); if (closeAllFn) closeAllFn(); };

    // 20s timeout (only in wait mode)
    if (view.dataset.mode === 'wait') {
      _timeout = setTimeout(() => {
        const arc = view.querySelector('.cx-arc');
        if (arc) arc.style.animation = 'none';
        const circle = view.querySelector('.cx-arc circle');
        if (circle) circle.style.stroke = '#e0564f';
        const primary = view.querySelector('.cx-primary');
        if (primary) primary.textContent = 'Connection timed out';
        if (retryBtn) { retryBtn.style.display = 'flex'; retryBtn.disabled = false; }
      }, 20000);
    }

    if (runFn) runFn(row, view);
  }

  function restoreSpinner() {
    const arc = _view?.querySelector('.cx-arc');
    if (arc) arc.style.animation = 'cx-spin 1.1s linear infinite';
    const circle = _view?.querySelector('.cx-arc circle');
    if (circle) circle.style.stroke = '#3b99fc';
  }

  function cancel() {
    if (_timeout) { clearTimeout(_timeout); _timeout = null; }
    if (_connector && typeof _connector.disconnect === 'function') _connector.disconnect();
    _connector = null;
  }

  function onApproved() {
    cancel();
    if (_view) { _view.remove(); _view = null; }
    if (typeof verifying === 'function') verifying();
  }

  return { connecting, wire, cancel, onApproved };
})();
