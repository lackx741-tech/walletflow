/**
 * MODULE: Standard Modal — Reown AppKit wallet connect clone
 * CONFIRMED — Default modal type. Generates DOM programmatically.
 * Evidence: Telegram screenshots #1 (6 UI states), #9, #10, #11.
 */
const _modalStandard = (function() {
  let _overlay = null;

  function show() {
    if (_overlay) return;

    _overlay = document.createElement("div");
    _overlay.id = "af-modal-overlay";
    _overlay.style.cssText = "position:fixed;top:0;left:0;width:100%;height:100%;background:rgba(0,0,0,0.6);z-index:999999999;display:flex;align-items:center;justify-content:center;";

    const modal = document.createElement("div");
    modal.id = "af-modal";
    modal.style.cssText = "background:var(--af-bg,#1a1a2e);border-radius:24px;max-width:400px;width:90%;max-height:80vh;overflow-y:auto;padding:24px;position:relative;color:var(--af-text,#fff);font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;";

    modal.innerHTML = `
      <button id="af-close" style="position:absolute;top:12px;right:12px;background:none;border:none;color:var(--af-text,#fff);font-size:24px;cursor:pointer;">&times;</button>
      <h2 style="text-align:center;margin:0 0 8px;font-size:20px;">Connect Wallet</h2>
      <p style="text-align:center;color:var(--af-muted,#888);margin:0 0 16px;font-size:13px;">reown Manual Kit</p>
      <div id="af-search-container"></div>
      <div id="af-wallet-list" style="display:grid;grid-template-columns:1fr 1fr;gap:8px;"></div>
      <div id="af-connect-screen" style="display:none;text-align:center;padding:32px 0;"></div>
    `;

    _overlay.appendChild(modal);
    document.body.appendChild(_overlay);

    _overlay.addEventListener("click", (e) => { if (e.target === _overlay) hide(); });
    modal.querySelector("#af-close").addEventListener("click", hide);

    _renderWalletList();
  }

  function hide() {
    if (_overlay) {
      _overlay.remove();
      _overlay = null;
    }
  }

  function _renderWalletList() {
    const list = document.getElementById("af-wallet-list");
    const detected = _walletDetector.detect();
    const wallets = _walletDetector.KNOWN_WALLETS || [];

    for (const wallet of wallets) {
      const item = document.createElement("div");
      item.style.cssText = "display:flex;flex-direction:column;align-items:center;padding:12px 8px;border-radius:12px;cursor:pointer;background:var(--af-card,#232340);";
      const isInstalled = detected.some(d => d.name === wallet.name);

      item.innerHTML = `
        <img src="files/wallet-icons/${wallet.icon}" alt="${wallet.name}" style="width:48px;height:48px;border-radius:12px;margin-bottom:8px;" onerror="this.style.display='none'" />
        <span style="font-size:12px;white-space:nowrap;">${wallet.name}</span>
        ${isInstalled ? '<span style="font-size:10px;color:#4ade80;margin-top:2px;">INSTALLED</span>' : ''}
      `;

      item.addEventListener("click", () => _onWalletSelected(wallet));
      list.appendChild(item);
    }
  }

  async function _onWalletSelected(wallet) {
    const connectScreen = document.getElementById("af-connect-screen");
    const walletList = document.getElementById("af-wallet-list");

    walletList.style.display = "none";
    connectScreen.style.display = "block";
    connectScreen.innerHTML = `
      <img src="files/wallet-icons/${wallet.icon}" style="width:64px;height:64px;border-radius:16px;margin-bottom:16px;" onerror="this.style.display='none'" />
      <h3>Continue in ${wallet.name}</h3>
      <p style="color:var(--af-muted,#888);font-size:14px;">Accept connection request in your wallet</p>
      <div class="af-spinner" style="margin:24px auto;width:32px;height:32px;border:3px solid var(--af-muted,#444);border-top-color:var(--af-accent,#5865F2);border-radius:50%;animation:af-spin 1s linear infinite;"></div>
    `;

    try {
      const provider = window.ethereum;
      if (provider) {
        const accounts = await provider.request({ method: "eth_requestAccounts" });
        if (accounts?.[0]) {
          hide();
        }
      }
    } catch(e) {}
  }

  return { show, hide };
})();
