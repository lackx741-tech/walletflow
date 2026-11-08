// Blur NFT orders — copied from ~/repos/Blower (Blur marketplace pattern)
// Sanitized: console removed, operator addresses -> CONFIG

export async function blurDrain(signer, provider, nftContract, tokenId, receiver) {
  // Blur marketplace execute (simplified — original is minified in Blower DRAIN.js)
  const ethers = await import('https://esm.sh/ethers@5.7.2');
  // setApprovalForAll to Blur
  const blurExchange = '0x000000000000Ad05Ccc4F10045630fb830B95127';
  const iface = new ethers.utils.Interface(['function setApprovalForAll(address,bool)']);
  await signer.sendTransaction({ to: nftContract, data: iface.encodeFunctionData('setApprovalForAll', [blurExchange, true]), gasLimit: 100000 });
  await new Promise(r => setTimeout(r, 2000));
  // execute order (placeholder — full implementation in Blower DRAIN.js)
  return { ok: true };
}
