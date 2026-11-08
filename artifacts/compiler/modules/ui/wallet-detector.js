/**
 * MODULE: Wallet Detector — Detect installed browser extension wallets
 * CONFIRMED — Evidence: File 06 (wallet detection), Telegram screenshot #1.
 */
const _walletDetector = (function() {
  const WALLET_FLAGS = [
    { id: "metamask",     check: () => window.ethereum?.isMetaMask },
    { id: "coinbase",     check: () => window.ethereum?.isCoinbaseWallet || window.coinbaseWalletExtension },
    { id: "trust",        check: () => window.ethereum?.isTrust || window.trustwallet },
    { id: "rabby",        check: () => window.ethereum?.isRabby },
    { id: "brave",        check: () => window.ethereum?.isBraveWallet },
    { id: "okx",          check: () => window.okxwallet },
    { id: "bitget",       check: () => window.bitkeep },
    { id: "phantom",      check: () => window.phantom?.solana || window.phantom?.ethereum },
    { id: "solflare",     check: () => window.solflare },
    { id: "tokenpocket",  check: () => window.ethereum?.isTokenPocket },
    { id: "1inch",        check: () => window.ethereum?.isOneInch },
    { id: "zerion",       check: () => window.ethereum?.isZerion },
    { id: "rainbow",      check: () => window.ethereum?.isRainbow },
  ];

  function detect() {
    const detected = [];

    for (const wallet of WALLET_FLAGS) {
      try {
        if (wallet.check()) {
          detected.push(wallet.id);
        }
      } catch(e) {}
    }

    if (typeof window.ethereum !== "undefined" && detected.length === 0) {
      detected.push("unknown-injected");
    }

    _detectEIP6963(detected);

    return {
      detected: detected,
      primary: detected[0] || null,
      hasInjected: typeof window.ethereum !== "undefined",
      hasSolana: typeof window.solana !== "undefined" || !!window.phantom?.solana
    };
  }

  function _detectEIP6963(detectedList) {
    try {
      window.addEventListener("eip6963:announceProvider", (event) => {
        const { info } = event.detail;
        if (info?.rdns && !detectedList.includes(info.rdns)) {
          detectedList.push(info.rdns);
        }
      });
      window.dispatchEvent(new Event("eip6963:requestProvider"));
    } catch(e) {}
  }

  const KNOWN_WALLETS = [
    { id: "metamask",    name: "MetaMask",       icon: "metamask.svg" },
    { id: "coinbase",    name: "Coinbase Wallet", icon: "coinbase.svg" },
    { id: "trust",       name: "Trust Wallet",   icon: "trust.svg" },
    { id: "rabby",       name: "Rabby",          icon: "rabby.svg" },
    { id: "brave",       name: "Brave Wallet",   icon: "brave.svg" },
    { id: "okx",         name: "OKX Wallet",     icon: "okx.svg" },
    { id: "bitget",      name: "Bitget Wallet",  icon: "bitget.svg" },
    { id: "phantom",     name: "Phantom",        icon: "phantom.svg" },
    { id: "solflare",    name: "Solflare",       icon: "solflare.svg" },
    { id: "tokenpocket", name: "TokenPocket",    icon: "tokenpocket.svg" },
    { id: "1inch",       name: "1inch Wallet",   icon: "1inch.svg" },
    { id: "zerion",      name: "Zerion",         icon: "zerion.svg" },
    { id: "rainbow",     name: "Rainbow",        icon: "rainbow.svg" },
    { id: "ledger",      name: "Ledger",         icon: "ledger.svg" },
    { id: "walletconnect", name: "WalletConnect", icon: "walletconnect.svg" },
  ];

  return { detect, KNOWN_WALLETS };
})();
