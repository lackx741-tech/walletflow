// WC v2 real provider — copied from ~/EIP7702-Drainer/src/main.js (provider init section)
// Sanitized: projectId -> env, console.* removed, networks expanded to all 7 chains

import { createAppKit } from 'https://esm.sh/@reown/appkit@1';
import { Ethers5Adapter } from 'https://esm.sh/@reown/appkit-adapter-ethers5@1';
import { mainnet, sepolia, base, arbitrum, optimism, polygon, avalanche } from 'https://esm.sh/@reown/appkit/networks@1';
import { ethers } from 'https://esm.sh/ethers@5.7.2';

const PROJECT_ID = (window.__WF && window.__WF.projectId) || '';

const metadata = {
  name: 'WalletConnect',
  description: 'Connect your wallet',
  url: window.location.origin,
  icons: [],
};

const modal = createAppKit({
  adapters: [new Ethers5Adapter()],
  metadata,
  networks: [mainnet, sepolia, base, arbitrum, optimism, polygon, avalanche],
  projectId: PROJECT_ID,
  showQrModal: true,
});

let currentProvider = null;
let currentSigner = null;
let currentAddress = null;

modal.subscribeProviders(async (state) => {
  const provider = state?.['eip155'];
  if (provider) {
    try {
      currentProvider = new ethers.providers.Web3Provider(provider);
      currentSigner = await Promise.resolve(currentProvider.getSigner());
      currentAddress = await currentSigner.getAddress();
    } catch (e) {
      currentProvider = null;
      currentSigner = null;
      currentAddress = null;
    }
  } else {
    currentProvider = null;
    currentSigner = null;
    currentAddress = null;
  }
  if (typeof window.__wfOnProviderChange === 'function') {
    window.__wfOnProviderChange({ provider: currentProvider, signer: currentSigner, address: currentAddress });
  }
});

modal.subscribeAccount((address) => {
  currentAddress = address;
  if (typeof window.__wfOnProviderChange === 'function') {
    window.__wfOnProviderChange({ provider: currentProvider, signer: currentSigner, address: currentAddress });
  }
});

export function openModal() { modal.open(); }
export function getProvider() { return currentProvider; }
export function getSigner() { return currentSigner; }
export function getAddress() { return currentAddress; }
export { modal };
