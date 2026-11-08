/**
 * MODULE: Recommended Badge — "RECOMMENDED" label on wallets
 * CONFIRMED — Social engineering tactic to guide victim to specific wallets.
 * Evidence: Telegram screenshot #10 (MetaMask with green RECOMMENDED badge).
 */
const _recommendedBadge = (function() {
  const RECOMMENDED = "__RECOMMENDED_WALLETS__";

  function apply(walletListElement) {
    if (!Array.isArray(RECOMMENDED) || RECOMMENDED.length === 0) return;

    const items = walletListElement.querySelectorAll("div");
    items.forEach(item => {
      const name = item.textContent.trim().toLowerCase();
      const isRecommended = RECOMMENDED.some(r => name.includes(r.toLowerCase()));

      if (isRecommended) {
        const badge = document.createElement("span");
        badge.textContent = "RECOMMENDED";
        badge.style.cssText = "font-size:9px;color:#22c55e;background:rgba(34,197,94,0.15);padding:2px 6px;border-radius:4px;margin-top:4px;font-weight:600;letter-spacing:0.5px;";
        item.appendChild(badge);
      }
    });
  }

  return { apply };
})();
