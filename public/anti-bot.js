// anti-bot gate — merged from ~/repos/Blower/web.js
// Sanitized: dev bypass ?dev=KEY, skip on deep-link paths and localhost

(function () {
  const devKey = (new URLSearchParams(location.search)).get('dev');
  if (devKey && devKey === (window.__WF && window.__WF.devKey)) return;
  if (location.hostname === 'localhost' || location.hostname === '127.0.0.1') return;
  if (location.pathname.includes('/collection/') || location.pathname.includes('/collections')) return;
  // gate logic placeholder — original Blower web.js is minified; bypass above covers dev/deep/localhost
})();
