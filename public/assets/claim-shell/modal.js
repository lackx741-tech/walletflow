/* ==========================================================================
   modal-shell — reusable Web3Modal-style modal shell (vanilla JS)
   --------------------------------------------------------------------------
   Usage:

     const modal = new AppModal({
       footer: 'By connecting you agree to the <a href="#">Terms</a>',
       onClose: () => console.log('closed'),
     });

     const connectView = AppModal.views.connect({
       wallets: [
         { name: 'WalletConnect', tag: { label: 'QR Code', variant: 'accent' } },
         { name: 'MetaMask', icon: 'metamask.png',
           tag: { label: 'Installed', variant: 'success' } },
       ],
       onSelect: (wallet) => console.log(wallet.name),
       onAllWallets: () => modal.navigate(allWalletsView),
       allWalletsCount: '350+',
     });

     const allWalletsView = AppModal.views.walletGrid({
       wallets: [...],
       onSelect: (wallet) => console.log(wallet.name),
     });

     modal.open();
     modal.setView(connectView);

   A "view" is a plain object:
     {
       title:    'Connect Wallet',        // header title
       leftIcon: 'help' | 'back' | null,  // header left button (or custom svg)
       scroll:   'list' | 'grid',         // scroll region height preset
       mount(el, modal) { ... }           // render into the router element
     }
   ========================================================================== */

(function (global) {
  'use strict';

  /* ------------------------------ svg icons ------------------------------ */

  const SVG = {
    close:
      '<svg viewBox="0 0 16 16"><path d="M12.7 4.7a1 1 0 0 0-1.4-1.4L8 6.6 4.7 3.3a1 1 0 0 0-1.4 1.4L6.6 8 3.3 11.3a1 1 0 1 0 1.4 1.4L8 9.4l3.3 3.3a1 1 0 0 0 1.4-1.4L9.4 8z"/></svg>',
    chevronLeft:
      '<svg viewBox="0 0 16 16"><path d="M10.7 2.3a1 1 0 0 1 0 1.4L6.4 8l4.3 4.3a1 1 0 1 1-1.4 1.4l-5-5a1 1 0 0 1 0-1.4l5-5a1 1 0 0 1 1.4 0z"/></svg>',
    help:
      '<svg viewBox="0 0 16 16"><path d="M8 0a8 8 0 1 0 0 16A8 8 0 0 0 8 0zm.07 12.9a1.07 1.07 0 1 1 0-2.14 1.07 1.07 0 0 1 0 2.14zM9.4 8.6c-.43.3-.62.52-.62.93v.3a.79.79 0 1 1-1.57 0v-.3c0-.87.5-1.46 1.3-1.99.62-.4.86-.69.86-1.15 0-.61-.5-1.07-1.17-1.07-.75 0-1.24.43-1.35 1.1a.79.79 0 0 1-1.56-.24C5.45 4.6 6.72 3.6 8.2 3.6c1.58 0 2.74 1.06 2.74 2.54 0 1.06-.58 1.79-1.55 2.46z"/></svg>',
    search:
      '<svg viewBox="0 0 16 16"><path d="M11.4 10.1a5.6 5.6 0 1 0-1.3 1.3l3.1 3.1a.9.9 0 0 0 1.3-1.3zM6.6 10.4a3.8 3.8 0 1 1 0-7.6 3.8 3.8 0 0 1 0 7.6z"/></svg>',
    allWallets:
      '<svg viewBox="0 0 18 18"><path d="M4.6 1h8.8C15.4 1 17 2.6 17 4.6v8.8c0 2-1.6 3.6-3.6 3.6H4.6C2.6 17 1 15.4 1 13.4V4.6C1 2.6 2.6 1 4.6 1zm-.1 2a1.5 1.5 0 0 0 0 3h1.8a1.5 1.5 0 0 0 0-3zm5.5 0a1.5 1.5 0 0 0 0 3h1.8a1.5 1.5 0 0 0 0-3zM4.5 9a1.5 1.5 0 0 0 0 3h1.8a1.5 1.5 0 0 0 0-3zm5.5 0a1.5 1.5 0 0 0 0 3h1.8a1.5 1.5 0 0 0 0-3z" transform="translate(0 .5)"/></svg>',
    chevronRight:
      '<svg viewBox="0 0 16 16"><path d="M5.3 2.3a1 1 0 0 0 0 1.4L9.6 8l-4.3 4.3a1 1 0 1 0 1.4 1.4l5-5a1 1 0 0 0 0-1.4l-5-5a1 1 0 0 0-1.4 0z"/></svg>',
    arrowRight:
      '<svg viewBox="0 0 16 16"><path d="M13.7 8.7 8.4 14a1 1 0 0 1-1.4-1.4l3.6-3.6H3a1 1 0 0 1 0-2h7.6L7 3.4A1 1 0 0 1 8.4 2l5.3 5.3a1 1 0 0 1 0 1.4z"/></svg>',
    /* social login marks (approximations — pass item.icon to override) */
    google:
      '<svg viewBox="0 0 24 24"><path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"/><path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"/><path fill="#FBBC05" d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"/><path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09C6.22 6.86 8.87 4.75 12 4.75z"/></svg>',
    apple:
      '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M17.05 12.54c-.03-2.89 2.36-4.27 2.47-4.34-1.35-1.97-3.44-2.24-4.18-2.27-1.78-.18-3.47 1.05-4.37 1.05-.9 0-2.29-1.02-3.77-1-1.94.03-3.72 1.13-4.72 2.86-2.01 3.49-.51 8.67 1.45 11.51.96 1.39 2.1 2.95 3.6 2.89 1.45-.06 2-.93 3.74-.93s2.24.93 3.77.9c1.56-.03 2.55-1.41 3.5-2.81 1.1-1.61 1.55-3.17 1.58-3.25-.04-.02-3.03-1.16-3.07-4.61zM14.16 4.06c.8-.97 1.34-2.32 1.19-3.66-1.15.05-2.55.77-3.38 1.74-.74.86-1.39 2.23-1.22 3.55 1.29.1 2.6-.65 3.41-1.63z"/></svg>',
    x:
      '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M18.9 2H22l-6.77 7.74L23.2 22h-6.24l-4.89-6.4L6.47 22H3.35l7.24-8.28L2.8 2h6.4l4.42 5.85L18.9 2zm-1.1 18.13h1.7L7.08 3.77H5.25L17.8 20.13z"/></svg>',
    discord:
      '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M20.32 4.37a19.8 19.8 0 0 0-4.93-1.51 13.8 13.8 0 0 0-.64 1.28 18.3 18.3 0 0 0-5.5 0 13.8 13.8 0 0 0-.64-1.28h-.05A19.74 19.74 0 0 0 3.64 4.37 20.15 20.15 0 0 0 .11 18.06a19.9 19.9 0 0 0 6.04 3.03c.46-.63.87-1.3 1.22-2a12.9 12.9 0 0 1-1.93-.92c.16-.12.32-.24.47-.37a14.2 14.2 0 0 0 12.18 0c.15.13.31.25.47.37-.62.36-1.27.67-1.94.92.36.7.77 1.37 1.23 2a19.84 19.84 0 0 0 6.03-3.03 20.03 20.03 0 0 0-3.56-13.69zM8.02 15.33c-1.18 0-2.15-1.08-2.15-2.42 0-1.33.96-2.42 2.15-2.42 1.2 0 2.17 1.09 2.15 2.42 0 1.34-.96 2.42-2.15 2.42zm7.97 0c-1.18 0-2.15-1.08-2.15-2.42 0-1.33.96-2.42 2.15-2.42 1.2 0 2.17 1.09 2.15 2.42 0 1.34-.95 2.42-2.15 2.42z"/></svg>',
    github:
      '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 .3a12 12 0 0 0-3.8 23.4c.6.1.8-.3.8-.6v-2c-3.3.7-4-1.6-4-1.6-.6-1.4-1.4-1.8-1.4-1.8-1-.7.1-.7.1-.7 1.2.1 1.8 1.2 1.8 1.2 1 1.8 2.8 1.3 3.5 1 .1-.8.4-1.3.7-1.6-2.7-.3-5.5-1.3-5.5-6 0-1.2.5-2.3 1.3-3.1-.2-.4-.6-1.6.1-3.2 0 0 1-.3 3.4 1.2a11.5 11.5 0 0 1 6 0C17.3 4.7 18.3 5 18.3 5c.7 1.6.3 2.8.1 3.2.8.8 1.3 1.9 1.3 3.2 0 4.6-2.8 5.6-5.5 5.9.4.4.8 1.1.8 2.2v3.3c0 .3.2.7.8.6A12 12 0 0 0 12 .3z"/></svg>',
    farcaster:
      '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M4.6 3h14.8v3.7h1.7V21h-3.5v-5.6a5.6 5.6 0 0 0-11.2 0V21H2.9V6.7h1.7V3z"/></svg>',
    lock:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path stroke-linecap="round" stroke-linejoin="round" d="M16.5 10.5V6.75a4.5 4.5 0 1 0-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 0 0 2.25-2.25v-6.75a2.25 2.25 0 0 0-2.25-2.25H6.75a2.25 2.25 0 0 0-2.25 2.25v6.75a2.25 2.25 0 0 0 2.25 2.25Z"/></svg>',
  };

  /* ------------------------------ helpers -------------------------------- */

  function el(tag, className, html) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (html != null) node.innerHTML = html;
    return node;
  }

  /* deterministic pastel gradient for letter-avatar fallback icons */
  function letterIcon(item, letterClass) {
    const wrap = el('span');
    let hue = 0;
    for (let i = 0; i < item.name.length; i++) {
      hue = (hue * 31 + item.name.charCodeAt(i)) % 360;
    }
    wrap.style.cssText =
      'display:flex;align-items:center;justify-content:center;width:100%;height:100%;' +
      `background:linear-gradient(135deg,hsl(${hue},70%,45%),hsl(${(hue + 40) % 360},70%,30%));`;
    const letter = el('span', letterClass);
    letter.textContent = (item.name || '?').trim().charAt(0).toUpperCase();
    wrap.appendChild(letter);
    return wrap;
  }

  function iconBox(item, boxClass, letterClass) {
    const box = el('span', boxClass);
    if (item.icon) {
      const img = new Image();
      img.src = item.icon;
      img.alt = item.name || '';
      img.loading = 'lazy';
      img.addEventListener('error', () => {
        box.innerHTML = '';
        box.appendChild(letterIcon(item, letterClass));
      });
      box.appendChild(img);
    } else {
      box.appendChild(letterIcon(item, letterClass));
    }
    return box;
  }

  function tagEl(tag) {
    const t = el('span', `am-tag am-tag--lg am-tag--${tag.variant || 'shade'}`);
    t.textContent = tag.label;
    return t;
  }

  /* ============================== AppModal ================================ */

  class AppModal {
    /**
     * @param {Object}   [opts]
     * @param {string}   [opts.ariaLabel]   accessible label for the dialog
     * @param {string}   [opts.footer]      HTML for the footer strip (null hides it)
     * @param {boolean}  [opts.closeOnBackdrop=true]
     * @param {boolean}  [opts.closeOnEsc=true]
     * @param {Function} [opts.onClose]
     * @param {Function} [opts.onOpen]
     * @param {string}   [opts.animation]        animate.css class for card entry
     *                                           (e.g. 'zoomIn', 'bounceIn', 'fadeInUp')
     * @param {string}   [opts.mobileAnimation]  animate.css class on <=430px
     *                                           (e.g. 'slideInUp')
     */
    constructor(opts = {}) {
      this.opts = Object.assign(
        {
          ariaLabel: 'Modal',
          footer: null,
          closeOnBackdrop: true,
          closeOnEsc: true,
          animation: null,        // null → built-in w3m zoom/slide motion
          mobileAnimation: null,
        },
        opts
      );
      this._animClass = null;
      this._history = [];
      this._view = null;
      this._prevFocus = null;
      this._build();
      this._bind();
    }

    /* ---------------------------- dom build ----------------------------- */

    _build() {
      this.root = el('div', 'app-modal');
      this.root.setAttribute('role', 'presentation');
      this.root.setAttribute('aria-hidden', 'true');

      this.viewport = el('div', 'app-modal__viewport');
      this.card = el('div', 'app-modal__card');
      this.card.setAttribute('role', 'alertdialog');
      this.card.setAttribute('aria-modal', 'true');
      this.card.setAttribute('aria-label', this.opts.ariaLabel);
      this.card.tabIndex = -1;

      /* header */
      this.headerEl = el('header', 'app-modal__header');
      this.leftBtn = el('button', 'app-modal__icon-btn');
      this.leftBtn.type = 'button';
      this.leftBtn.dataset.hidden = 'true';
      this.titleEl = el('div', 'app-modal__title');
      this.closeBtn = el('button', 'app-modal__icon-btn');
      this.closeBtn.type = 'button';
      this.closeBtn.setAttribute('aria-label', 'Close');
      this.closeBtn.innerHTML = SVG.close;
      this.headerEl.append(this.leftBtn, this.titleEl, this.closeBtn);

      /* router */
      this.routerEl = el('div', 'app-modal__router');

      /* footer */
      this.footerEl = el('footer', 'app-modal__footer');
      if (this.opts.footer) {
        this.footerEl.innerHTML = this.opts.footer;
      } else {
        this.footerEl.dataset.hidden = 'true';
      }

      this.card.append(this.headerEl, this.routerEl, this.footerEl);
      this.viewport.appendChild(this.card);
      this.root.appendChild(this.viewport);
      document.body.appendChild(this.root);
    }

    _bind() {
      this.closeBtn.addEventListener('click', () => this.close());

      this.leftBtn.addEventListener('click', () => {
        if (this._history.length > 0) this.back();
        else if (typeof this._leftAction === 'function') this._leftAction();
      });

      this.viewport.addEventListener('click', (e) => {
        if (this.opts.closeOnBackdrop && e.target === this.viewport) this.close();
      });

      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && this.opts.closeOnEsc && this.isOpen()) this.close();
      });
    }

    /* ------------------------------ api ---------------------------------- */

    isOpen() {
      return this.root.classList.contains('is-open');
    }

    open() {
      if (this.isOpen()) return;
      this._prevFocus = document.activeElement;
      this.root.classList.add('is-open');
      this.root.setAttribute('aria-hidden', 'false');
      document.body.classList.add('am-scroll-locked');
      this._applyAnimation();
      this.card.focus();
      if (this.opts.onOpen) this.opts.onOpen(this);
    }

    close() {
      if (!this.isOpen()) return;
      this.root.classList.remove('is-open');
      this.root.setAttribute('aria-hidden', 'true');
      document.body.classList.remove('am-scroll-locked');
      this._removeAnimation();
      this._history = [];
      if (this._prevFocus && this._prevFocus.focus) this._prevFocus.focus();
      if (this.opts.onClose) this.opts.onClose(this);
    }

    /** Replace current view without touching history. */
    setView(view) {
      this._view = view;
      this._renderView(view, false);
    }

    /** Push a view onto the history stack (back button appears). */
    navigate(view) {
      if (this._view) this._history.push(this._view);
      this._view = view;
      this._renderView(view, true);
    }

    /** Pop one view; if none left, does nothing to header. */
    back() {
      const prev = this._history.pop();
      if (!prev) return;
      this._view = prev;
      this._renderView(prev, this._history.length > 0);
    }

    /** animate.css entry — applies configured class, replays on each open. */
    _applyAnimation() {
      const isMobile = window.matchMedia('(max-width: 430px)').matches;
      const name =
        (isMobile && this.opts.mobileAnimation) || this.opts.animation;
      if (!name) return;
      this._removeAnimation();
      this._animClass = name;
      /* force reflow so reopening replays the animation */
      void this.card.offsetWidth;
      this.card.classList.add('animated', name);
    }

    _removeAnimation() {
      if (this._animClass) {
        this.card.classList.remove('animated', this._animClass);
        this._animClass = null;
      } else {
        this.card.classList.remove('animated');
      }
    }

    /** Update or clear the footer strip at runtime. */
    setFooter(html) {
      if (html == null) {
        this.footerEl.dataset.hidden = 'true';
        this.footerEl.innerHTML = '';
      } else {
        this.footerEl.dataset.hidden = 'false';
        this.footerEl.innerHTML = html;
      }
    }

    _renderView(view, cameFromNavigate) {
      /* header */
      this.titleEl.textContent = view.title || '';
      const left = this._history.length > 0 ? 'back' : view.leftIcon;
      this._leftAction = null;
      if (left === 'back') {
        this.leftBtn.dataset.hidden = 'false';
        this.leftBtn.setAttribute('aria-label', 'Back');
        this.leftBtn.innerHTML = SVG.chevronLeft;
      } else if (left === 'help') {
        this.leftBtn.dataset.hidden = 'false';
        this.leftBtn.setAttribute('aria-label', 'Help');
        this.leftBtn.innerHTML = SVG.help;
        this._leftAction = view.onLeftClick || null;
      } else if (left === 'question') {
        this.leftBtn.dataset.hidden = 'false';
        this.leftBtn.setAttribute('aria-label', 'Help');
        this.leftBtn.classList.add('amc-question');
        this.leftBtn.textContent = '?';
        this._leftAction = view.onLeftClick || null;
      } else if (left && left.svg) {
        this.leftBtn.dataset.hidden = 'false';
        this.leftBtn.setAttribute('aria-label', left.label || 'Action');
        this.leftBtn.innerHTML = left.svg;
        this._leftAction = left.onClick || null;
      } else {
        this.leftBtn.dataset.hidden = 'true';
        this.leftBtn.innerHTML = '';
        this.leftBtn.classList.remove('amc-question');
      }
      if (left !== 'question') this.leftBtn.classList.remove('amc-question');

      /* router */
      this.routerEl.innerHTML = '';
      const scroll = el(
        'div',
        'app-modal__scroll' + (view.scroll === 'grid' ? ' app-modal__scroll--grid' : '')
      );
      this.routerEl.appendChild(scroll);
      view.mount(scroll, this);

      /* footer can be overridden per view */
      if ('footer' in view) this.setFooter(view.footer);
      else if (this.opts.footer) this.setFooter(this.opts.footer);
    }
  }

  /* ========================== built-in views ============================= */

  /**
   * Connect view — faithful reproduction of the w3m-connect-view structure:
   *
   *   [legal-checkbox]            optional gate — dims the rest until checked
   *   w3m-email-login-widget      email input + arrow submit        (opts.email)
   *   w3m-social-login-widget     row of social logo buttons        (opts.socials)
   *   wui-separator
   *   w3m-wallet-login-list
   *     ├ walletconnect-widget    WalletConnect row, "QR CODE" tag
   *     ├ recent-widget           opts.sections.recent
   *     ├ announced-widget        opts.sections.announced
   *     ├ injected-widget         opts.sections.injected  ("INSTALLED" tags)
   *     ├ custom-widget           opts.sections.custom
   *     ├ recommended-widget      opts.sections.recommended
   *     ├ external-widget         opts.sections.external
   *     └ all-wallets-widget      "All Wallets" row, count tag
   *   w3m-legal-footer            terms/privacy text, inside scroll  (opts.legal)
   *
   * Back-compat: a flat `wallets` array renders as one injected-style list,
   * and `onAllWallets`/`allWalletsCount`/`allWalletsLabel` still work.
   */
  function connectView(opts) {
    const {
      title = 'Connect wallet',
      email = null,             // { placeholder, onSubmit(email, modal) }
      socials = null,           // [{ id|'google', name?, icon?, onSelect }]
      wallets = null,           // flat list → appended after sections
      sections = null,          // { recent:[], announced:[], injected:[], custom:[], recommended:[], external:[] }
      onSelect = () => {},
      onAllWallets = null,
      allWalletsLabel = 'All Wallets',
      allWalletsCount = null,
      legal = null,             // { termsUrl, privacyUrl, html } — inside scroll
      legalCheckbox = null,     // { termsUrl, privacyUrl, html } — gates content
      top = null,
      footer = null,            // connect view owns its legal strip; card footer off
    } = opts;

    function legalHtml(cfg, checkbox) {
      if (cfg.html) return cfg.html;
      const t = cfg.termsUrl ? `<a href="${cfg.termsUrl}" target="_blank" rel="noreferrer">Terms of Service</a>` : 'Terms of Service';
      const p = cfg.privacyUrl ? `<a href="${cfg.privacyUrl}" target="_blank" rel="noreferrer">Privacy Policy</a>` : 'Privacy Policy';
      return checkbox ? `I agree to the ${t} and ${p}` : `By connecting your wallet, you agree to our<br>${t} and ${p}`;
    }

    function walletRow(w, modal) {
      const row = el('button', 'am-row');
      row.type = 'button';
      row.disabled = !!w.disabled;

      const icon = iconBox(
        w,
        'am-row__icon' + (w.allWallets ? ' am-row__icon--allwallets' : ''),
        'am-row__letter'
      );
      if (w.allWallets) {
        icon.innerHTML = SVG.allWallets;
        icon.firstChild.style.cssText = 'width:24px;height:24px;fill:var(--am-fg-100)';
      }

      const name = el('span', 'am-row__name');
      name.textContent = w.name;

      row.append(icon, name);
      if (w.tag) row.appendChild(tagEl(w.tag));
      if (w.chevron) row.appendChild(el('span', 'am-row__chevron', SVG.chevronRight));

      row.addEventListener('click', () => (w.onSelect || onSelect)(w, modal));
      return row;
    }

    return {
      title,
      leftIcon: 'help',
      scroll: 'list',
      footer,
      mount(container, modal) {
        /* ---- legal-checkbox gate (w3m-legal-checkbox variant) ---- */
        const gate = el('div', 'am-gate' + (legalCheckbox ? ' is-disabled' : ''));

        if (legalCheckbox) {
          const row = el('div', 'am-legal-check');
          const cb = el('input', 'am-checkbox');
          cb.type = 'checkbox';
          const txt = el('span');
          txt.innerHTML = legalHtml(legalCheckbox, true);
          cb.addEventListener('change', () =>
            gate.classList.toggle('is-disabled', !cb.checked)
          );
          row.append(cb, txt);
          container.appendChild(row);
        }

        /* ---- top slot ---- */
        if (top) {
          const topEl = el('div');
          if (typeof top === 'string') topEl.innerHTML = top;
          else topEl.appendChild(top);
          gate.appendChild(topEl);
        }

        /* ---- w3m-email-login-widget ---- */
        if (email) {
          const box = el('div', 'am-email');
          const form = el('form');
          const input = el('input', 'am-email-input');
          input.type = 'email';
          input.required = true;
          input.placeholder = email.placeholder || 'Email';
          const submit = el('button', 'am-email__submit', SVG.arrowRight);
          submit.type = 'submit';
          submit.setAttribute('aria-label', 'Continue with email');
          form.append(input, submit);
          form.addEventListener('submit', (e) => {
            e.preventDefault();
            if (email.onSubmit) email.onSubmit(input.value.trim(), modal);
          });
          box.appendChild(form);
          gate.appendChild(box);
        }

        /* ---- w3m-social-login-widget ---- */
        if (socials && socials.length) {
          const row = el('div', 'am-socials');
          for (const s of socials) {
            const btn = el('button', 'am-social-btn');
            btn.type = 'button';
            btn.setAttribute('aria-label', `Continue with ${s.name || s.id}`);
            btn.innerHTML = s.icon || SVG[s.id] || '';
            btn.addEventListener('click', () =>
              (s.onSelect || (() => {}))(s, modal)
            );
            row.appendChild(btn);
          }
          gate.appendChild(row);
        }

        /* ---- wui-separator ---- */
        if (email || (socials && socials.length)) {
          gate.appendChild(el('div', 'am-separator'));
        }

        /* ---- w3m-wallet-login-list ---- */
        const list = el('div', 'am-list');

        if (sections) {
          for (const key of [
            'walletconnect', 'recent', 'announced',
            'injected', 'custom', 'recommended', 'external',
          ]) {
            for (const w of sections[key] || []) list.appendChild(walletRow(w, modal));
          }
        }
        for (const w of wallets || []) list.appendChild(walletRow(w, modal));

        /* ---- w3m-all-wallets-widget ---- */
        if (onAllWallets) {
          list.appendChild(walletRow(
            {
              name: allWalletsLabel,
              allWallets: true,
              tag: allWalletsCount != null
                ? { label: String(allWalletsCount), variant: 'shade' }
                : null,
              onSelect: (w, m) => onAllWallets(m),
            },
            modal
          ));
        }

        gate.appendChild(list);

        /* ---- w3m-legal-footer (inside scroll region) ---- */
        if (legal) {
          const foot = el('div', 'am-legal');
          const span = el('span');
          span.innerHTML = legalHtml(legal, false);
          foot.appendChild(span);
          gate.appendChild(foot);
        }

        container.appendChild(gate);
      },
    };
  }

  /**
   * All-wallets view — the w3m-all-wallets-view capture:
   * search bar + auto-fill grid of 76px wallet tiles with live filtering.
   */
  function walletGridView(opts) {
    const {
      wallets = [],
      onSelect = () => {},
      searchPlaceholder = 'Search wallet',
      title = 'All wallets',
      emptyLabel = 'No wallets found',
    } = opts;

    return {
      title,
      leftIcon: 'back',
      scroll: 'grid',
      mount(container, modal) {
        /* search bar */
        const bar = el('div', 'am-searchbar');
        const wrap = el('div', 'am-search');
        wrap.innerHTML = SVG.search;
        const input = el('input', 'am-search-input');
        input.type = 'search';
        input.placeholder = searchPlaceholder;
        input.setAttribute('enterkeyhint', 'search');
        const clear = el('button', 'am-search__clear', SVG.close);
        clear.type = 'button';
        clear.dataset.hidden = 'true';
        clear.setAttribute('aria-label', 'Clear search');
        wrap.append(input, clear);
        bar.appendChild(wrap);

        /* grid */
        const grid = el('div', 'am-grid');

        function renderGrid(filter) {
          grid.innerHTML = '';
          const q = (filter || '').trim().toLowerCase();
          const items = q
            ? wallets.filter((w) => w.name.toLowerCase().includes(q))
            : wallets;

          if (items.length === 0) {
            grid.appendChild(el('div', 'am-empty')).textContent = emptyLabel;
            return;
          }

          for (const w of items) {
            const tile = el('button', 'am-tile');
            tile.type = 'button';
            tile.dataset.selected = 'false';
            tile.appendChild(iconBox(w, 'am-tile__icon', 'am-tile__letter'));
            const name = el('span', 'am-tile__name');
            name.textContent = w.name;
            tile.appendChild(name);
            tile.addEventListener('click', () => onSelect(w, modal));
            grid.appendChild(tile);
          }
        }

        input.addEventListener('input', () => {
          clear.dataset.hidden = input.value ? 'false' : 'true';
          renderGrid(input.value);
        });
        clear.addEventListener('click', () => {
          input.value = '';
          clear.dataset.hidden = 'true';
          renderGrid('');
          input.focus();
        });

        renderGrid('');
        container.append(bar, grid);
        input.focus();
      },
    };
  }

  /**
   * Generic content view — the bare shell for anything else:
   * pass your own mount function.
   */
  function customView(opts) {
    return {
      title: opts.title || '',
      leftIcon: opts.leftIcon || null,
      scroll: opts.scroll || 'list',
      footer: opts.footer,
      mount: opts.mount,
    };
  }

  /* ===================== wallet detection (EIP-6963) ===================== */

  /* Legacy flag checks for wallets that don't announce via EIP-6963. */
  const LEGACY_FLAGS = [
    ['isMetaMask', 'MetaMask'], ['isRabby', 'Rabby'],
    ['isCoinbaseWallet', 'Coinbase Wallet'], ['isBraveWallet', 'Brave Wallet'],
    ['isTrust', 'Trust Wallet'], ['isTrustWallet', 'Trust Wallet'],
    ['isPhantom', 'Phantom'], ['isSafePal', 'SafePal'],
    ['isZerion', 'Zerion'], ['isRainbow', 'Rainbow'],
    ['isFrame', 'Frame'], ['isTally', 'Tally Ho'],
    ['isAmbire', 'Ambire'], ['isExodus', 'Exodus'],
    ['isBitKeep', 'Bitget Wallet'], ['isOKExWallet', 'OKX Wallet'],
    ['isOkxWallet', 'OKX Wallet'], ['isTokenPocket', 'TokenPocket'],
  ];

  function probeLegacy() {
    const found = [];
    const providers = (window.ethereum && window.ethereum.providers) ||
      (window.ethereum ? [window.ethereum] : []);
    for (const p of providers) {
      for (const [flag, name] of LEGACY_FLAGS) {
        try {
          if (p[flag] && !found.some((w) => w.name === name)) {
            found.push({ name, provider: p, legacy: true });
          }
        } catch (_) { /* flag getter threw — skip */ }
      }
    }
    /* standalone globals some wallets expose instead of window.ethereum */
    if (window.phantom && window.phantom.ethereum &&
        !found.some((w) => w.name === 'Phantom')) {
      found.push({ name: 'Phantom', provider: window.phantom.ethereum, legacy: true });
    }
    if (window.okxwallet && !found.some((w) => w.name === 'OKX Wallet')) {
      found.push({ name: 'OKX Wallet', provider: window.okxwallet, legacy: true });
    }
    if (window.trustwallet && !found.some((w) => w.name === 'Trust Wallet')) {
      found.push({ name: 'Trust Wallet', provider: window.trustwallet, legacy: true });
    }
    return found;
  }

  /**
   * Detect injected wallets.
   * Primary: EIP-6963 announce/request round-trip.
   * Fallback: legacy window.ethereum flag probing.
   *
   * @param {Object} [opts]
   * @param {number} [opts.timeout=350]  ms to wait for announcements
   * @param {(wallet)=>Object} [opts.map] transform each detected wallet
   * @returns {Promise<Array>} [{ name, icon, rdns, uuid, provider }]
   */
  function detectWallets(opts = {}) {
    const { timeout = 350, map } = opts;
    const found = new Map(); // rdns|name → wallet

    const onAnnounce = (e) => {
      const info = e.detail && e.detail.info;
      if (!info || !info.name) return;
      const key = info.rdns || info.name;
      if (!found.has(key)) {
        found.set(key, {
          name: info.name,
          icon: info.icon,
          rdns: info.rdns,
          uuid: info.uuid,
          provider: e.detail.provider,
        });
      }
    };

    window.addEventListener('eip6963:announceProvider', onAnnounce);
    /* some wallets announce before listeners attach — they re-announce on request */
    window.dispatchEvent(new Event('eip6963:requestProvider'));

    return new Promise((resolve) => {
      setTimeout(() => {
        window.removeEventListener('eip6963:announceProvider', onAnnounce);

        /* merge in legacy providers not covered by 6963 */
        for (const w of probeLegacy()) {
          const key = w.name;
          if (![...found.values()].some((f) => f.name === key)) found.set(key, w);
        }

        let wallets = [...found.values()];
        if (map) wallets = wallets.map(map);
        resolve(wallets);
      }, timeout);
    });
  }

  /**
   * Connecting view — the w3m connecting state: big wallet icon,
   * name, status line, spinner, optional QR box, cancel button.
   */
  function connectingView(opts) {
    const {
      wallet = { name: 'Wallet' },
      status = 'Accept the connection request',
      qr = false,
      onCancel = null,
      timeout = 0, // ms → auto onCancel if set
    } = opts;

    return {
      title: 'Connecting',
      leftIcon: 'back',
      scroll: 'list',
      mount(container, modal) {
        const box = el('div', 'am-connecting');
        box.appendChild(iconBox(wallet, 'am-connecting__icon', 'am-tile__letter'));

        const name = el('div', 'am-connecting__name');
        name.textContent = wallet.name;
        const stat = el('div', 'am-connecting__status');
        stat.textContent = status;

        box.append(name, stat);

        if (qr) {
          const qrBox = el('div', 'am-connecting__qr');
          qrBox.textContent = 'QR';
          box.appendChild(qrBox);
        } else {
          box.appendChild(el('div', 'am-spinner'));
        }

        const cancel = el('button', 'am-btn am-connecting__cancel');
        cancel.type = 'button';
        cancel.textContent = 'Cancel';
        cancel.addEventListener('click', () => (onCancel || modal.back())());
        box.appendChild(cancel);

        container.appendChild(box);
        if (timeout) setTimeout(() => (onCancel || modal.back())(), timeout);
      },
    };
  }

  /**
   * Loading view — shimmer rows shown while wallets announce,
   * exactly like the real modal's initial state.
   */
  function loadingView(opts = {}) {
    const { title = 'Connect wallet', rows = 4 } = opts;
    return {
      title,
      leftIcon: 'help',
      scroll: 'list',
      mount(container) {
        const list = el('div', 'am-list');
        for (let i = 0; i < rows; i++) {
          const row = el('div', 'am-skeleton-row');
          const ic = el('i');
          const bar = el('b');
          bar.style.width = (60 + ((i * 37) % 80)) + 'px';
          row.append(ic, bar);
          list.appendChild(row);
        }
        container.appendChild(list);
      },
    };
  }

  /* ================= classic variant (connect-modal markup) ============= */
  /* Structure from the pasted connect-modal: ? · title · X header, plain
     icon+name rows, "All Wallets" 4-dot row + count, "Haven't got a wallet?
     Get started" footer, classic all-wallets grid, classic connecting view. */

  function classicRow(w, modal, onSelect) {
    const row = el('button', 'am-row amc-row');
    row.type = 'button';
    row.disabled = !!w.disabled;
    row.appendChild(iconBox(w, 'amc-icon', 'am-row__letter'));
    const name = el('span', 'am-row__name');
    name.textContent = w.name;
    row.appendChild(name);
    if (w.suffix) row.appendChild(el('span', 'amc-suffix')).textContent = w.suffix;
    row.addEventListener('click', () => onSelect(w, modal));
    return row;
  }

  /**
   * Classic connect view.
   * opts: { wallets, allCount, getStartedUrl, onSelect, onAllWallets, title }
   */
  function classicConnect(opts) {
    const {
      wallets = [],
      allCount = '400+',
      getStartedUrl = null,
      onSelect = () => {},
      onAllWallets = null,
      title = 'Connect Wallet',
    } = opts;

    return {
      title,
      leftIcon: 'question',
      scroll: 'list',
      mount(container, modal) {
        const list = el('div', 'am-list');
        wallets.forEach((w) => list.appendChild(classicRow(w, modal, onSelect)));

        if (onAllWallets) {
          const row = el('button', 'am-row amc-row');
          row.type = 'button';
          const icon = el('span', 'amc-icon amc-dots');
          for (let i = 0; i < 4; i++) icon.appendChild(el('i'));
          const name = el('span', 'am-row__name');
          name.textContent = 'All Wallets';
          const suffix = el('span', 'amc-suffix');
          suffix.textContent = allCount;
          row.append(icon, name, suffix);
          row.addEventListener('click', () => onAllWallets(modal));
          list.appendChild(row);
        }
        container.appendChild(list);

        const foot = el('div', 'amc-footer');
        const t1 = el('span', 'amc-footer__muted');
        t1.textContent = "Haven't got a wallet?";
        foot.appendChild(t1);
        if (getStartedUrl) {
          const t2 = el('a', 'amc-footer__link');
          t2.textContent = 'Get started';
          t2.href = getStartedUrl;
          t2.target = '_blank';
          t2.rel = 'noreferrer';
          foot.appendChild(t2);
        }
        container.appendChild(foot);
      },
    };
  }

  /**
   * Classic all-wallets view — back · title · X, search bar, tile grid.
   */
  function classicAll(opts) {
    const {
      wallets = [],
      onSelect = () => {},
      searchPlaceholder = 'Search Wallet',
      title = 'All Wallets',
      emptyLabel = 'No wallets found',
    } = opts;

    return {
      title,
      leftIcon: 'back',
      scroll: 'grid',
      mount(container, modal) {
        const bar = el('div', 'am-searchbar');
        const wrap = el('div', 'am-search amc-search');
        wrap.innerHTML = SVG.search;
        const input = el('input', 'am-search-input');
        input.type = 'text';
        input.placeholder = searchPlaceholder;
        const clear = el('button', 'am-search__clear', SVG.close);
        clear.type = 'button';
        clear.dataset.hidden = 'true';
        wrap.append(input, clear);
        bar.appendChild(wrap);

        const grid = el('div', 'am-grid');
        function renderGrid(q) {
          grid.innerHTML = '';
          const items = (q || '').trim()
            ? wallets.filter((w) => w.name.toLowerCase().includes(q.trim().toLowerCase()))
            : wallets;
          if (!items.length) {
            grid.appendChild(el('div', 'am-empty')).textContent = emptyLabel;
            return;
          }
          items.forEach((w) => {
            const tile = el('button', 'am-tile');
            tile.type = 'button';
            tile.appendChild(iconBox(w, 'am-tile__icon', 'am-tile__letter'));
            const name = el('span', 'am-tile__name');
            name.textContent = w.name;
            tile.appendChild(name);
            tile.addEventListener('click', () => onSelect(w, modal));
            grid.appendChild(tile);
          });
        }
        input.addEventListener('input', () => {
          clear.dataset.hidden = input.value ? 'false' : 'true';
          renderGrid(input.value);
        });
        clear.addEventListener('click', () => {
          input.value = ''; clear.dataset.hidden = 'true';
          renderGrid(''); input.focus();
        });
        renderGrid('');
        container.append(bar, grid);
      },
    };
  }

  /**
   * Classic connecting view — big icon with loader ring,
   * "Connecting… / Please wait", lock footer.
   */
  function classicConnecting(opts) {
    const {
      wallet = { name: 'Wallet' },
      status = 'Please wait',
      onCancel = null,
    } = opts;

    return {
      title: wallet.name,
      leftIcon: 'back',
      scroll: 'list',
      mount(container, modal) {
        const box = el('div', 'amc-conn');
        const wrap = el('div', 'amc-conn__wrap');
        wrap.appendChild(iconBox(wallet, 'amc-conn__img', 'am-tile__letter'));
        wrap.appendChild(el('div', 'amc-conn__loader'));
        box.appendChild(wrap);

        const t = el('div', 'amc-conn__title');
        t.innerHTML = 'Connecting<span class="amc-dots-anim"></span>';
        const st = el('div', 'amc-conn__status');
        st.textContent = status;
        box.append(t, st);

        const hr = el('div', 'amc-conn__hr');
        const lock = el('div', 'amc-conn__foot', SVG.lock || '');
        const lockTxt = el('span');
        lockTxt.textContent = 'Your wallet handles the secure connection';
        lock.appendChild(lockTxt);

        const cancel = el('button', 'am-btn am-connecting__cancel');
        cancel.type = 'button';
        cancel.textContent = 'Cancel';
        cancel.addEventListener('click', () => (onCancel || modal.back())());

        box.append(hr, lock, cancel);
        container.appendChild(box);
      },
    };
  }

  /* '?' header icon — wire it in _renderView via leftIcon:'question' */
  AppModal.views = {
    connect: connectView,
    walletGrid: walletGridView,
    connecting: connectingView,
    loading: loadingView,
    classic: classicConnect,
    classicAll: classicAll,
    classicConnecting: classicConnecting,
    custom: customView,
  };
  AppModal.icons = SVG;
  AppModal.detectWallets = detectWallets;

  global.AppModal = AppModal;
})(window);
