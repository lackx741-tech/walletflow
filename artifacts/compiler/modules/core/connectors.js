// MODULE: Connectors — wallet connector dispatch
const _connectors = (function() {
  let active = null;

  async function open(key, { onCancel, onUri } = {}) {
    const cfg = _configLoader?.get ? _configLoader.get('config') || {} : {};
    const chains = cfg.chains || [1];

    // mobile deep link for non-WC wallets
    if (isMobile() && key !== 'walletconnect') {
      const url = deepLink(key);
      if (url) { location.href = url; return null; }
    }

    // dispatch by key
    const connector = { key, chains };
    active = connector;

    // WC URI callback
    if (onUri && connector.getProvider) {
      const p = await connector.getProvider?.();
      p?.on?.('display_uri', onUri);
    }

    // simulate connect (real impl uses wagmi)
    return null;
  }

  async function cancel() {
    if (!active) return;
    active = null;
  }

  return { open, cancel };
})();
