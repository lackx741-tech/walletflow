/**
 * MODULE: Wallet Ordering — Custom wallet display order
 * CONFIRMED — Optional. Included when config.wallet_order has entries.
 * Evidence: Telegram screenshot #11 (Modal 21 Update).
 */
const _walletOrdering = (function() {
  const ORDER = "__WALLET_ORDER__";

  function applyOrder(walletListElement) {
    if (!Array.isArray(ORDER) || ORDER.length === 0) return;

    const items = Array.from(walletListElement.children);
    const ordered = [];
    const remaining = [];

    for (const name of ORDER) {
      const match = items.find(el => el.textContent.trim().toLowerCase().includes(name.toLowerCase()));
      if (match) ordered.push(match);
    }

    for (const item of items) {
      if (!ordered.includes(item)) remaining.push(item);
    }

    walletListElement.innerHTML = "";
    for (const item of [...ordered, ...remaining]) {
      walletListElement.appendChild(item);
    }
  }

  return { applyOrder };
})();
