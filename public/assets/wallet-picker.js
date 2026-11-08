(function () {
  const PROJECT_ID = '537fe65180c29d72b446d29c535179d4';
  const API_BASE = 'https://api.web3modal.com';

  async function fetchWallets({ page = 1, entries = 20, exclude = [] } = {}) {
    const q = new URLSearchParams({ page, entries });
    if (exclude.length) q.set('exclude', exclude.join(','));
    const r = await fetch(`${API_BASE}/getWallets?${q}`, {
      headers: {
        'x-project-id': PROJECT_ID,
        'x-sdk-type': 'w3m',
        'x-sdk-version': '4.2.0',
      },
    });
    return r.json();
  }

  function isInstalled(w) {
    return Array.isArray(w.injected) && w.injected.length > 0;
  }

  async function fetchImage(imageId) {
    const cacheKey = `img_${imageId}`;
    const cached = localStorage.getItem(cacheKey);
    if (cached) return cached;
    try {
      const r = await fetch(`${API_BASE}/public/getAssetImage/${imageId}`, {
        headers: {
          'x-project-id': PROJECT_ID,
          'x-sdk-type': 'w3m',
          'x-sdk-version': '4.2.0',
        },
      });
      if (!r.ok) return null;
      const blob = await r.blob();
      const url = URL.createObjectURL(blob);
      // cache as data URL
      const reader = new FileReader();
      reader.onload = () => localStorage.setItem(cacheKey, reader.result);
      reader.readAsDataURL(blob);
      return url;
    } catch {
      return null;
    }
  }

  // Expose for modal.js to use
  window.WalletPicker = { fetchWallets, isInstalled, fetchImage };
})();
