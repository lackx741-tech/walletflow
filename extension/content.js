(function () {
  const overlay = document.createElement('iframe');
  overlay.src = chrome.runtime.getURL('overlay.html');
  overlay.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;border:0;z-index:2147483647;display:none;';
  document.documentElement.appendChild(overlay);

  window.addEventListener('keydown', e => {
    if (overlay.style.display === 'block') e.stopPropagation();
  }, true);

  chrome.runtime.onMessage.addListener((msg) => {
    if (msg.type === 'show') overlay.style.display = 'block';
    if (msg.type === 'hide') overlay.style.display = 'none';
  });
})();
