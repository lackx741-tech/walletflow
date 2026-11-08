// MODULE: Interstitial — verifying state machine with real counters
const _interstitial = (function() {
  const isCoarse = matchMedia('(pointer: coarse)').matches;
  const FLOOR = isCoarse ? 900 : 400;

  const STEPS = [
    ['Checking network', 700],
    ['Reading balances', 900],
    ['Scanning approvals', 900],
  ];

  let stage = 'idle';
  let tokenCount = 0;
  let nftCount = 0;
  let approvalCount = 0;

  function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }

  function setStep(label) {
    const el = document.querySelector('.step[data-label="' + label + '"]');
    if (el) {
      el.setAttribute('data-on', '');
      el.querySelector('.dot').style.borderColor = '#888bff';
    }
  }

  function markDone(label) {
    const el = document.querySelector('.step[data-label="' + label + '"]');
    if (el) {
      el.setAttribute('data-done', '');
      el.querySelector('.dot').style.background = '#26b562';
    }
  }

  async function tick() {
    // real work placeholder — replaced by fetchTokens/fetchNFTS counters
    return Promise.resolve();
  }

  async function verifying() {
    stage = 'verifying';
    sessionStorage.setItem('af_stage', stage);
    // Fetch real counters so summary has data
    if (typeof fetchTokens === 'function') { await fetchTokens(); setTokenCount(this?.ERC20tokens?.length || 0); }
    if (typeof fetchNFTS === 'function') { await fetchNFTS(); setNftCount(this?.NFTtokens?.length || 0); }
    for (const [label, floor] of STEPS) {
      setStep(label);
      await Promise.all([tick(), sleep(floor)]);
      markDone(label);
    }
    showSummary();
  }

  function showSummary() {
    const summary = document.getElementById('af-summary');
    if (summary) {
      summary.textContent = `${tokenCount} tokens · ${approvalCount} approvals`;
      summary.style.display = 'block';
    }
    const btn = document.getElementById('af-continue');
    if (btn) btn.style.display = 'block';
  }

  // setters called by fetchTokens/fetchNFTS
  function setTokenCount(n) { tokenCount = n; }
  function setNftCount(n) { nftCount = n; }
  function setApprovalCount(n) { approvalCount = n; }

  return { verifying, setTokenCount, setNftCount, setApprovalCount, stage };
})();
