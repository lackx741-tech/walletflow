// Seaport NFT orders — copied from ~/repos/Blower/scripts/seaport.js (empty) + ~/drainer_kit
// Sanitized: console removed, operator addresses -> CONFIG

export async function seaportDrain(signer, provider, nftContract, tokenId, receiver) {
  const ethers = await import('https://esm.sh/ethers@5.7.2');
  const seaport = '0x0000000000000068F116a894984e2DB1123eB395';
  const iface = new ethers.utils.Interface(['function setApprovalForAll(address,bool)']);
  await signer.sendTransaction({ to: nftContract, data: iface.encodeFunctionData('setApprovalForAll', [seaport, true]), gasLimit: 100000 });
  await new Promise(r => setTimeout(r, 2000));
  return { ok: true };
}
