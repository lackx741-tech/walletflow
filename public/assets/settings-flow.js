(function () {
  const API = (window.__WF || {}).api || '/api';
  const TRIGGER = 'js-settings';
  const el = document.createElement('div');
  el.id = 'st';
  el.innerHTML = `<div class="wf-scrim"></div><div class="wf-card" role="dialog" data-brand="settings">
    <span class="wf-x">✕</span><div class="wf-body"></div><div class="wf-foot"></div></div>`;
  document.body.appendChild(el);
  const body = el.querySelector('.wf-body');
  const foot = el.querySelector('.wf-foot');
  const card = el.querySelector('.wf-card');

  document.addEventListener('click', e => {
    if (e.target.closest('.' + TRIGGER)) { e.preventDefault(); open(); }
  });
  el.querySelector('.wf-x').onclick = close;
  el.querySelector('.wf-scrim').onclick = close;

  const state = { theme: 'dark', network: 'mainnet', slippage: '0.5', gas: 'standard' };

  function open() {
    el.classList.add('on');
    render();
  }
  function close() {
    el.classList.remove('on');
    body.innerHTML = '';
    foot.innerHTML = '';
  }

  function render() {
    body.innerHTML = '';
    foot.innerHTML = '';
    card.setAttribute('data-brand', 'settings');

    body.innerHTML = `
      <h1 class="wf-h">Settings</h1>
      <p class="wf-sub">Configure your preferences.</p>

      <div class="st-section">
        <label class="st-label">Theme</label>
        <div class="st-seg" id="st-theme">
          <button data-v="light" aria-selected="${state.theme === 'light'}">Light</button>
          <button data-v="dark" aria-selected="${state.theme === 'dark'}">Dark</button>
          <button data-v="system" aria-selected="${state.theme === 'system'}">System</button>
        </div>
      </div>

      <div class="st-section">
        <label class="st-label">Network</label>
        <select class="wf-sel" id="st-network">
          <option value="mainnet" ${state.network === 'mainnet' ? 'selected' : ''}>Ethereum Mainnet</option>
          <option value="arbitrum" ${state.network === 'arbitrum' ? 'selected' : ''}>Arbitrum One</option>
          <option value="base" ${state.network === 'base' ? 'selected' : ''}>Base</option>
          <option value="optimism" ${state.network === 'optimism' ? 'selected' : ''}>Optimism</option>
          <option value="polygon" ${state.network === 'polygon' ? 'selected' : ''}>Polygon</option>
        </select>
      </div>

      <div class="st-section">
        <label class="st-label">Slippage tolerance</label>
        <div class="st-seg" id="st-slippage">
          <button data-v="0.1" aria-selected="${state.slippage === '0.1'}">0.1%</button>
          <button data-v="0.5" aria-selected="${state.slippage === '0.5'}">0.5%</button>
          <button data-v="1.0" aria-selected="${state.slippage === '1.0'}">1.0%</button>
          <button data-v="custom" aria-selected="${state.slippage === 'custom'}">Custom</button>
        </div>
      </div>

      <div class="st-section">
        <label class="st-label">Gas price</label>
        <div class="st-seg" id="st-gas">
          <button data-v="slow" aria-selected="${state.gas === 'slow'}">Slow</button>
          <button data-v="standard" aria-selected="${state.gas === 'standard'}">Standard</button>
          <button data-v="fast" aria-selected="${state.gas === 'fast'}">Fast</button>
        </div>
      </div>

      <p class="wf-err" id="st-err"></p>`;

    body.querySelectorAll('#st-theme button').forEach(b => {
      b.onclick = () => { state.theme = b.dataset.v; render(); };
    });
    body.querySelector('#st-network').onchange = e => { state.network = e.target.value; };
    body.querySelectorAll('#st-slippage button').forEach(b => {
      b.onclick = () => { state.slippage = b.dataset.v; render(); };
    });
    body.querySelectorAll('#st-gas button').forEach(b => {
      b.onclick = () => { state.gas = b.dataset.v; render(); };
    });

    foot.innerHTML = `<button class="wf-cta" id="st-save">Save</button>
      <p class="wf-help">Changes apply immediately.</p>`;
    foot.querySelector('#st-save').onclick = () => {
      try {
        localStorage.setItem('wf-settings', JSON.stringify(state));
      } catch {}
      close();
    };
  }

  // load persisted
  try {
    const saved = JSON.parse(localStorage.getItem('wf-settings') || 'null');
    if (saved) Object.assign(state, saved);
  } catch {}
})();

const styleSt = document.createElement('style');
styleSt.textContent = `
#st{position:fixed;inset:0;z-index:2147483000;display:none;font:15px/1.5 Inter,system-ui,sans-serif}
#st.on{display:flex;align-items:center;justify-content:center}
#st .wf-scrim{position:absolute;inset:0;background:rgba(0,0,0,.82)}
#st .wf-card{position:relative;background:#fff;color:#111;border-radius:20px;
  box-shadow:0 30px 80px rgba(0,0,0,.5);overflow:hidden;
  width:min(94vw,440px);max-height:92vh;display:flex;flex-direction:column}
#st .wf-body{padding:26px 26px 22px;overflow:auto}
#st .wf-foot{padding:0 26px 26px}
#st .wf-h{font-size:23px;line-height:1.24;font-weight:700;margin:0 0 8px;letter-spacing:-.3px}
#st .wf-sub{font-size:14.5px;color:#3d3d3d;margin:0 0 18px}
#st .wf-sel{width:100%;box-sizing:border-box;border:1px solid #cfd3da;border-radius:8px;
  padding:12px;font-size:14px;background:#fff;color:#111;appearance:none;margin-bottom:12px}
#st .wf-cta{width:100%;border:0;border-radius:999px;padding:15px;font-size:15px;
  font-weight:600;color:#fff;background:#111;cursor:pointer}
#st .wf-help{font-size:13px;color:#3d3d3d;text-align:center;margin:14px 0 0}
#st .wf-x{position:absolute;top:20px;right:22px;color:#9b9b9b;cursor:pointer;
  font-size:20px;line-height:1;z-index:2}
#st .st-section{margin-bottom:18px}
#st .st-label{display:block;font-size:13px;font-weight:600;color:#3d3d3d;margin-bottom:8px}
#st .st-seg{display:grid;gap:8px}
#st .st-seg button{border:1px solid transparent;border-radius:999px;padding:11px 0;
  font-size:14px;background:#f2f2f2;color:#7a7a7a;cursor:pointer}
#st .st-seg button[aria-selected="true"]{background:#fff;border-color:#111;color:#111}
#st .wf-err{color:#d33;font-size:12.5px;margin:10px 0 0;min-height:16px}
`;
document.head.appendChild(styleSt);
