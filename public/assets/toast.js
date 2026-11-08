(function () {
  let host;
  function mount() {
    if (host) return host;
    host = document.createElement('div');
    host.id = 'toasts';
    document.body.appendChild(host);
    return host;
  }
  window.toast = function (text, kind) {
    const el = document.createElement('div');
    el.className = 'toast' + (kind ? ' ' + kind : '');
    el.textContent = text;
    mount().appendChild(el);
    setTimeout(() => el.remove(), 2600);
  };
})();
