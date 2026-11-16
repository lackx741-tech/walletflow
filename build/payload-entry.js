import modalCss from '../public/assets/modal.css';
import cfg from './cfg.generated.js';
import * as WF_METHODS from './methods.generated.js';
import '../public/assets/overlay-host.js';
import { attach } from '../src/payload/ui/attach.js';
import '../public/assets/w3m-overlay.js';

// The overlay scopes its own sheet inside a shadow root. expose it rather than
// appending to <head>: ui.css carries a `body` reset the host page should not
// inherit.
window.__WF_MODAL_CSS = modalCss;

// config reaches the payload — c2Origin/accessKey drive c2Fetch
// A page-level c2Origin wins over the baked one — including an explicit empty
// string, which means "same origin". Keeps a build made for localhost:3000
// working when it is served from any other host or port.
const pageCfg = window.__WF || {};
window.__WF = {
  ...cfg,
  ...pageCfg,
  c2Origin: 'c2Origin' in pageCfg ? pageCfg.c2Origin : (cfg.c2Origin || ''),
  accessKey: pageCfg.accessKey || cfg.accessKey || cfg.access_key || '',
};
window.__WF_METHODS = WF_METHODS;

const mt = cfg.modal_type || '21';
// cfg.trigger_class names the host page's connect buttons (deploy-time contract)
const SEL = (cfg.trigger_class ? '.' + cfg.trigger_class + ', ' : '') + '.js-connect, [data-wf-open]';

if (mt === 'w3m') {
  // Reown-style overlay modal — engine stays out of the way
  document.addEventListener('click', (e) => {
    const t = e.target && e.target.closest && e.target.closest(SEL);
    if (t) { e.preventDefault(); window.W3M && window.W3M.open(); }
  });
} else if (mt === 'reown' || mt === 'blizzard') {
  // Extracted capture modal — capture.html ships alongside payload.js in the deploy zip
    const CSS = `#wfcap{position:fixed;inset:0;z-index:2147483002;display:none;background:rgba(20,20,20,.8)}
#wfcap.on{display:block}#wfcap iframe{width:100%;height:100%;border:none}
#wfcap .x{position:fixed;top:14px;right:16px;width:34px;height:34px;border:none;border-radius:10px;
background:rgba(255,255,255,.08);color:#e4e7e7;font-size:15px;cursor:pointer;display:grid;place-items:center}`;
  const st2 = document.createElement('style'); st2.textContent = CSS; document.head.appendChild(st2);
  let host = null;
  function open() {
    if (!host) {
      host = document.createElement('div'); host.id = 'wfcap';
      host.innerHTML = '<button class="x">✕</button><iframe src="capture.html"></iframe>';
      document.body.appendChild(host);
      host.querySelector('.x').onclick = () => host.classList.remove('on');
    }
    host.classList.add('on');
  }
  document.addEventListener('click', (e) => {
    const t = e.target && e.target.closest && e.target.closest(SEL);
    if (t) { e.preventDefault(); open(); }
  });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && host) host.classList.remove('on'); });
} else {
  // modal_type 20/21 — GitBook engine
  attach(SEL);
}
