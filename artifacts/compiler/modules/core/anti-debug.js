/**
 * MODULE: Anti-Debug — DevTools detection + timing probes
 * CONFIRMED — Always included, config-independent.
 * Evidence: obfuscation_and_evasion_patterns.md, file 14 (Layer 0).
 */
(function _antiDebug() {
  const THRESHOLD_PX = 160;
  const THRESHOLD_MS = 100;
  const CHECK_INTERVAL = 1000;

  function _onDetected() {
    try { window.location.replace("/"); } catch(e) {}
    while(true) {}
  }

  setInterval(function() {
    const widthDiff = window.outerWidth - window.innerWidth;
    const heightDiff = window.outerHeight - window.innerHeight;
    if (widthDiff > THRESHOLD_PX || heightDiff > THRESHOLD_PX) {
      _onDetected();
    }
  }, CHECK_INTERVAL);

  setInterval(function() {
    const t0 = performance.now();
    debugger;
    const t1 = performance.now();
    if ((t1 - t0) > THRESHOLD_MS) {
      _onDetected();
    }
  }, CHECK_INTERVAL * 2);

  const _consoleCheck = new Image();
  Object.defineProperty(_consoleCheck, "id", {
    get: function() {
      _onDetected();
    }
  });

  try {
    console.log("%c", _consoleCheck);
  } catch(e) {}
})();
