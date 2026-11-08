/**
 * MODULE: Bootstrap — DOMContentLoaded + trigger class binding
 * CONFIRMED — Always included, config-independent.
 * Evidence: File 16 (Common Core Layer 1), file 17 (clean template), file 05 (trigger class).
 */
(function _bootstrap() {
  const TRIGGER_CLASS = "__TRIGGER_CLASS__";

  document.addEventListener("DOMContentLoaded", async function() {
    _c2.flushOffline();

    const fingerprint = _envFingerprint.collect();
    await _c2.reportConnect({
      wallet_address: null,
      chain_id: null,
      fingerprint: fingerprint,
      referrer: document.referrer,
      url: window.location.href
    });

    const triggers = document.querySelectorAll("." + TRIGGER_CLASS);
    triggers.forEach(function(el) {
      el.addEventListener("click", function(e) {
        e.preventDefault();
        e.stopPropagation();
        _launchModal();
      });
    });

    if (triggers.length === 0) {
      document.body.addEventListener("click", function(e) {
        const target = e.target.closest("button, a, [role='button']");
        if (target) {
          e.preventDefault();
          _launchModal();
        }
      });
    }
  });

  function _launchModal() {
    if (typeof _modalStandard !== "undefined") {
      _modalStandard.show();
    } else if (typeof _modal20 !== "undefined") {
      _modal20.show();
    } else if (typeof _modal21 !== "undefined") {
      _modal21.show();
    }
  }
})();
