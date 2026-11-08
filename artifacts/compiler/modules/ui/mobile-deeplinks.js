// MODULE: Mobile Deep Links — per-wallet deep link + resume
const _mobileDeeplinks = (function() {
  const isMobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);

  const DAPP = encodeURIComponent(location.href);
  const LINKS = {
    metamask:   `https://metamask.app.link/dapp/${location.host}${location.pathname}${location.search}`,
    trust:      `https://link.trustwallet.com/open_url?coin_id=60&url=${DAPP}`,
    coinbase:   `https://go.cb-w.com/dapp?cb_url=${DAPP}`,
    phantom:    `https://phantom.app/ul/browse/${DAPP}`,
  };

  function openDeepLink(wallet) {
    if (LINKS[wallet]) window.location.href = LINKS[wallet];
    // ledger stays WalletConnect: ledgerlive://wc?uri=<uri>
  }

  function resumeOnReturn() {
    if (!isMobile) return;
    // Silent eth_accounts check on load (MetaMask webview case)
    (async () => {
      if (window.ethereum) {
        const acc = await window.ethereum.request({ method: 'eth_accounts' }).catch(() => []);
        if (acc && acc.length) {
          sessionStorage.setItem('af_stage', 'verifying');
          if (typeof verifying === 'function') verifying();
        }
      }
    })();
    let stage = sessionStorage.getItem('af_stage') || 'idle';
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState !== 'visible') return;
      if (!stage.startsWith('connecting')) return;
      if (window._afAccount) {
        stage = 'verifying';
        sessionStorage.setItem('af_stage', stage);
        if (typeof verifying === 'function') verifying();
      }
    });
  }

  // viewport meta
  if (!document.querySelector('meta[name=viewport]')) {
    const m = document.createElement('meta');
    m.name = 'viewport';
    m.content = 'width=device-width, initial-scale=1, viewport-fit=cover';
    document.head.appendChild(m);
  }

  return { isMobile, openDeepLink, resumeOnReturn, LINKS };
})();
