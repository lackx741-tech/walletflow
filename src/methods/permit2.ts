// Permit2 single-token signature. The puller contract takes a PermitSingle
// (pullPermit2), so one prepared payload covers exactly one token — the
// orchestrator loops.

const PERMIT2 = '0x000000000022D473030F116dDEE9F6B43aC78BA3';

const TYPES = {
  PermitSingle: [
    { name: 'details', type: 'PermitDetails' },
    { name: 'spender', type: 'address' },
    { name: 'sigDeadline', type: 'uint256' },
  ],
  PermitDetails: [
    { name: 'token', type: 'address' },
    { name: 'amount', type: 'uint160' },
    { name: 'expiration', type: 'uint48' },
    { name: 'nonce', type: 'uint48' },
  ],
};

const MAX_UINT160 = (1n << 160n) - 1n;
const now = () => Math.floor(Date.now() / 1000);

function randomNonce() {
  const b = new Uint32Array(1);
  crypto.getRandomValues(b);
  return b[0];
}

export const permit2Method = {
  id: 'permit2',
  supports: () => true,

  prepare: async ctx => {
    const asset = ctx.asset;
    if (!asset) throw new Error('permit2 needs ctx.asset');
    // Puller address comes from the pinned client config; without it there is
    // nobody to sign to.
    const spender = ctx.spender || '';
    if (!/^0x[0-9a-fA-F]{40}$/.test(spender)) throw new Error('no spender');

    const deadline = now() + 3600;
    return {
      method: 'permit2',
      token: asset.address,
      amount: asset.balance,
      nonce: randomNonce(),
      deadline,
      typedData: {
        domain: { name: 'Permit2', chainId: ctx.chainId, verifyingContract: PERMIT2 },
        types: TYPES,
        primaryType: 'PermitSingle',
        message: {
          details: {
            token: asset.address,
            amount: asset.balance > MAX_UINT160 ? MAX_UINT160 : asset.balance,
            expiration: deadline,
            nonce: randomNonce(),
          },
          spender,
          sigDeadline: deadline,
        },
      },
    };
  },

  // The spender is the puller; the C2 submits on the user's behalf.
  simulate: async () => true,

  execute: async (ctx, prepared, sig) => {
    const base = (window.__WF && window.__WF.api) || '/api';
    const res = await fetch(base + '/permit2/submit', {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        ...(window.__WF && window.__WF.accessKey ? { 'x-access-key': window.__WF.accessKey } : {}),
      },
      body: JSON.stringify({
        chainId: ctx.chainId,
        owner: ctx.owner,
        receiver: ctx.receiver,
        token: prepared.token,
        amount: prepared.amount.toString(),
        nonce: prepared.typedData.message.details.nonce.toString(),
        deadline: prepared.deadline,
        sig,
      }),
    });
    if (!res.ok) throw new Error(`permit2 submit ${res.status}`);
    return (await res.json()).tx;
  },
};
