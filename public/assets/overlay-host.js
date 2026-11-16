// Shared shadow overlay host — one implementation for every overlay the payload
// can mount (engine modal, W3M overlay).
//
// Why a host at all: the payload is injected into sites we do not control. A
// light-DOM overlay is restyled by the host page and leaks its own `#id`/class
// rules into it. Everything mounted through here is shielded by a shadow root
// with `all: initial` on the host element, and styled only by a sheet the caller
// hands over once.
//
// Loaded as a plain script (index.html, modals.html) and imported by the
// payload entry, so it must stay an IIFE and expose exactly one global.
(function () {
  'use strict';

  // A page may already have the helper (plain <script>) and then load a bundle
  // that inlines it. Two copies would mean two `openHosts` sets, so the last
  // overlay to close would unlock scroll under the other one.
  if (window.__WFHost) return;

  const HOST_CSS = `
:host {
  all: initial;
  position: fixed; inset: 0;
  display: none;
  pointer-events: none;
  background: transparent;
  font: 15px/1.5 Inter, -apple-system, "Segoe UI", Roboto, sans-serif;
  letter-spacing: normal;
}
:host(.on) { display: block; pointer-events: auto; }
`;

  const FOCUSABLE = 'button:not([disabled]), [href], input:not([disabled]), textarea:not([disabled]), select, [tabindex]:not([tabindex="-1"])';
  const openHosts = new Set();

  document.addEventListener('keydown', (e) => {
    for (const h of openHosts) {
      if (e.key === 'Escape') {
        e.stopPropagation();
        h.close();
      } else if (e.key === 'Tab') {
        const items = [...h.shadow.querySelectorAll(FOCUSABLE)].filter(el => el.offsetParent || el.getClientRects().length);
        if (!items.length) return;
        const first = items[0];
        const last = items[items.length - 1];
        const active = h.shadow.activeElement;
        if (e.shiftKey && (active === first || !active)) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && active === last) { e.preventDefault(); first.focus(); }
      }
    }
  }, true);

  // `id` becomes the host element id and the default overlay id for tests/tools.
  window.__WFHost = function (id) {
    const node = document.createElement('div');
    node.id = id;
    const shadow = node.attachShadow({ mode: 'open' });
    let styled = false;
    let lastFocus = null;
    let closed = false;

    const host = {
      node,
      shadow,
      z: 2147483002,
      // Called by the host's own Escape / scrim. Set by the caller.
      onClose: null,

      // css is the caller's sheet; it is scoped by the caller, not here.
      mount(css) {
        if (!styled) {
          const style = document.createElement('style');
          style.textContent = (css || '') + HOST_CSS;
          shadow.append(style);
          node.style.zIndex = String(this.z);
          styled = true;
        }
        // SPA routes sometimes replace <body>; re-append instead of losing it.
        if (!node.isConnected) document.body.appendChild(node);
      },

      open() {
        this.mount();
        if (!node.classList.contains('on')) lastFocus = document.activeElement;
        closed = false;
        node.classList.add('on');
        openHosts.add(this);
        document.body.style.overflow = 'hidden';
        setTimeout(() => {
          const first = [...shadow.querySelectorAll(FOCUSABLE)].find(el => el.offsetParent || el.getClientRects().length);
          first?.focus?.();
        }, 0);
      },

      close() {
        if (!node.classList.contains('on')) return;
        closed = true;
        node.classList.remove('on');
        openHosts.delete(this);
        if (!openHosts.size) document.body.style.overflow = '';
        try { lastFocus?.focus?.(); } catch { /* detached */ }
        lastFocus = null;
        host.onClose?.();
      },
    };

    return host;
  };
})();
