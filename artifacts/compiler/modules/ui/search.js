/**
 * MODULE: Search — "Search Wallet 500+" functionality
 * CONFIRMED — Text filter over wallet list in modal.
 */
const _search = (function() {
  function inject(containerId) {
    const container = document.getElementById(containerId || "af-search-container");
    if (!container) return;

    const input = document.createElement("input");
    input.type = "text";
    input.placeholder = "Search Wallet 500+";
    input.id = "af-search-input";
    input.style.cssText = "width:100%;padding:12px 16px;background:var(--af-card,#232340);border:1px solid var(--af-border,#333);border-radius:12px;color:var(--af-text,#fff);font-size:14px;margin-bottom:12px;box-sizing:border-box;outline:none;";

    input.addEventListener("input", () => {
      const query = input.value.toLowerCase().trim();
      const items = document.querySelectorAll("#af-wallet-list > div, #af-wallet-list-20 > div");

      items.forEach(item => {
        const name = item.textContent.toLowerCase();
        item.style.display = name.includes(query) ? "" : "none";
      });
    });

    container.appendChild(input);
  }

  return { inject };
})();
