// Mint one v2 pairing URI and hand back its approval promise.
//
// The provider is the cheapest legitimate way to open a relay pairing without
// pulling in sign-client's full session stack. `showQrModal:false` keeps the
// provider's own UI out of the way — the URI is emitted on `display_uri` and the
// sheet renders it, so the QR and the copy button stay ours.

import { EthereumProvider } from '@walletconnect/ethereum-provider';

let pending = null;

export async function generateWcUri({ projectId, chains = [1] } = {}) {
  if (!projectId) throw new Error('wcProjectId missing');

  // One provider at a time: a second pairing while the first is unapproved
  // would mint a URI nothing is listening on.
  if (pending) { try { pending.provider.disconnect(); } catch {} pending = null; }

  const provider = await EthereumProvider.init({
    projectId,
    chains,
    optionalChains: [1, 56, 42161, 10, 137, 8453, 43114],
    showQrModal: false,
    metadata: {
      name: window.__WF?.site || document.title || 'Wallet',
      description: window.__WF?.site || 'Wallet',
      url: location.origin,
      icons: [location.origin + '/favicon.ico'],
    },
  });

  const first = new Promise((resolve, reject) => {
    const t = setTimeout(() => reject(new Error('no pairing uri')), 20_000);
    provider.on('display_uri', uri => {
      clearTimeout(t);
      resolve(String(uri));
    });
  });

  // connect() rejects if the sheet is abandoned. On success the provider holds
  // the account, so the approval resolves with the same {address, provider,
  // chainId} shape createSession/_pair use elsewhere.
  const approval = provider.connect().then(() => {
    const address = provider.accounts?.[0];
    if (!address) throw new Error('paired without an account');
    return { address, provider, chainId: provider.chainId };
  });
  const uri = await first;

  pending = { provider, uri };
  approval.then(() => { pending = null; }).catch(() => { pending = null; });

  // Reject-safe: surface the failure through the same promise the sheet awaits.
  approval.catch(() => {});
  return { uri, approval, provider };
}
