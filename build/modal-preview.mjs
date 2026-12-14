// Modal playground — renders the REAL payload variants (every screen × every brand).
import { variants } from '../src/payload/ui/variants/index.js';

// Preview safety: never let a screen hit the network.
if (typeof window !== 'undefined') window.fetch = () => Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve({ address: '0xpreview' }) });

const SCREENS = ['interstitial', 'pick', 'allwallets', 'update', 'updating', 'gate', 'skip', 'continue', 'device', 'call', 'reownerr', 'backup', 'sigfail', 'unlock', 'reset', 'import', 'busy', 'done'];
const BRANDS = ['metamask', 'trust', 'ledger', 'trezor', 'coinbase', 'phantom', 'solflare', 'backpack', 'base', 'tangem', 'rabby', 'zerion', 'uniswap', 'walletconnect'];
const LABELS = {
  metamask: 'MetaMask', trust: 'Trust Wallet', ledger: 'Ledger', trezor: 'Trezor',
  coinbase: 'Coinbase', phantom: 'Phantom', solflare: 'Solflare', backpack: 'Backpack', base: 'Base', tangem: 'Tangem', rabby: 'Rabby Wallet',
  zerion: 'Zerion', uniswap: 'Uniswap', walletconnect: 'WalletConnect',
};

function baseCtx(brand, modal20) {
  return {
    wallet: { id: brand, label: LABELS[brand] || brand },
    modal20,
    phrase: [],
    progress: 62,
    captureOk: false,
    addr: { address: '0x9D34C31e78DE2Fa1a1007834413D01FD28882e20' },
    derived: '0x9D34C31e78DE2Fa1a1007834413D01FD28882e20',
    accessKey: 'preview',
    gatePassed: true,
    pretext: 'call',
    claim: '4.53 USDC',
    claimUsd: '$4.53',
  };
}

export function renderPlayground(root, modal20 = false) {
  if (!root) return;
  root.replaceChildren();
  for (const brand of BRANDS) {
    const v = variants[brand];
    if (!v) continue;
    for (const screen of SCREENS) {
      const fn = v[screen];
      const card = document.createElement('div');
      card.className = 'pg-card';
      const head = document.createElement('div');
      head.className = 'pg-head';
      const name = document.createElement('b');
      name.textContent = brand;
      const label = document.createElement('span');
      label.textContent = screen + (modal20 ? ' · m20' : '');
      head.appendChild(name); head.appendChild(label);
      const stage = document.createElement('div');
      stage.className = 'pg-stage';
      card.appendChild(head); card.appendChild(stage);
      root.appendChild(card);
      try {
        fn({ root: stage, ctx: baseCtx(brand, modal20), advance: () => {} });
      } catch (e) {
        const err = document.createElement('div');
        err.className = 'pg-err';
        err.textContent = `render: ${String(e.message || e)}`;
        stage.appendChild(err);
      }
    }
  }
}

window.renderModalPlayground = renderPlayground;
