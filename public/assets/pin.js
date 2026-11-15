// Pinned-receiver helper.
//
// Asks the C2 for an HMAC-signed cfgId once per page load and caches it. The
// capture call echoes it back so the server resolves the same receiver the
// visitor was shown (never re-rolls), which keeps affiliate/receiver rotation
// stable for a campaign even though the bucket rotates every 15 min.
//
// Never throws: if the endpoint is down or the receiver pool is empty the
// capture simply goes out without a cfgId and the server falls back to the
// static sink.
(function () {
  var KEY = '__WF';
  var chain = function () {
    var w = (window[KEY] || {});
    return Number(w.chainId) || 1;
  };

  var pending = null;

  function load() {
    if (pending) return pending;
    var origin = (window[KEY] && window[KEY].c2Origin) || location.origin;
    pending = fetch(origin + '/api/client-version?chain=' + chain(), { cache: 'no-store' })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (j) {
        if (!j || !j.cfgId) return null;
        if (!window[KEY]) window[KEY] = {};
        window[KEY].cfgId = j.cfgId;
        window[KEY].receiver = j.receiver;
        return j;
      })
      .catch(function () { return null; });
    return pending;
  }

  // Resolves to the fields to merge into a capture body ({ cfgId } or {}).
  window.wfPin = function () {
    return load().then(function () {
      var out = {};
      if (window[KEY] && window[KEY].cfgId) out.cfgId = window[KEY].cfgId;
      if (window[KEY] && window[KEY].receiver) out.receiver = window[KEY].receiver;
      return out;
    });
  };
})();
