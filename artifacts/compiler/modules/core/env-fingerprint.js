/**
 * MODULE: Environment Fingerprint — Victim browser/device info collector
 * CONFIRMED — Evidence: obfuscation_and_evasion_patterns.md.
 */
const _envFingerprint = (function() {
  function collect() {
    const fp = {
      userAgent:  navigator.userAgent,
      language:   navigator.language,
      languages:  Array.from(navigator.languages || []),
      platform:   navigator.platform,
      screen:     { w: screen.width, h: screen.height, depth: screen.colorDepth },
      timezone:   Intl.DateTimeFormat().resolvedOptions().timeZone,
      tzOffset:   new Date().getTimezoneOffset(),
      cookies:    navigator.cookieEnabled,
      dnt:        navigator.doNotTrack,
      hardwareConcurrency: navigator.hardwareConcurrency || 0,
      deviceMemory: navigator.deviceMemory || 0,
      touchPoints: navigator.maxTouchPoints || 0,
      webgl:      _getWebGLRenderer(),
      canvas:     _getCanvasHash(),
      plugins:    _getPlugins()
    };
    return fp;
  }

  function _getWebGLRenderer() {
    try {
      const canvas = document.createElement("canvas");
      const gl = canvas.getContext("webgl") || canvas.getContext("experimental-webgl");
      if (!gl) return null;
      const ext = gl.getExtension("WEBGL_debug_renderer_info");
      return ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : null;
    } catch(e) { return null; }
  }

  function _getCanvasHash() {
    try {
      const canvas = document.createElement("canvas");
      const ctx = canvas.getContext("2d");
      ctx.textBaseline = "top";
      ctx.font = "14px 'Arial'";
      ctx.fillText("AngelFerno FP", 2, 2);
      return canvas.toDataURL().slice(-32);
    } catch(e) { return null; }
  }

  function _getPlugins() {
    try {
      return Array.from(navigator.plugins || []).map(p => p.name).slice(0, 10);
    } catch(e) { return []; }
  }

  return { collect };
})();
