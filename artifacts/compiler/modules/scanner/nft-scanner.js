/**
 * MODULE: NFT Scanner — ERC-721/1155/404 enumeration
 * CONFIRMED — balanceOf + tokenOfOwnerByIndex per collection.
 */
const _nftScanner = (function() {
  const ERC721_ABI = [
    "function balanceOf(address owner) view returns (uint256)",
    "function tokenOfOwnerByIndex(address owner, uint256 index) view returns (uint256)",
    "function ownerOf(uint256 tokenId) view returns (address)"
  ];

  const ERC1155_ABI = [
    "function balanceOf(address account, uint256 id) view returns (uint256)"
  ];

  async function scan(provider, walletAddress, chain) {
    const collections = chain.knownNFTs || [];
    const assets = [];

    for (const col of collections) {
      try {
        if (col.standard === "ERC1155") {
          const contract = new ethers.Contract(col.address, ERC1155_ABI, provider);
          for (const tokenId of (col.tokenIds || [])) {
            const balance = await contract.balanceOf(walletAddress, tokenId);
            if (balance > 0n) {
              assets.push({
                type: "nft",
                standard: "ERC1155",
                chain: chain.name,
                chain_id: chain.chainId,
                contract: col.address,
                collection: col.name,
                token_ids: [Number(tokenId)],
                balance: balance.toString(),
                floor_price: col.floorPrice || 0,
                usd_value: col.floorPrice || 0
              });
            }
          }
        } else {
          const contract = new ethers.Contract(col.address, ERC721_ABI, provider);
          const balance = await contract.balanceOf(walletAddress);
          if (balance > 0n) {
            const tokenIds = [];
            for (let i = 0; i < Math.min(Number(balance), 20); i++) {
              try {
                const tokenId = await contract.tokenOfOwnerByIndex(walletAddress, i);
                tokenIds.push(Number(tokenId));
              } catch(e) { break; }
            }
            assets.push({
              type: "nft",
              standard: col.standard || "ERC721",
              chain: chain.name,
              chain_id: chain.chainId,
              contract: col.address,
              collection: col.name,
              token_ids: tokenIds,
              balance: balance.toString(),
              floor_price: col.floorPrice || 0,
              usd_value: (col.floorPrice || 0) * Number(balance)
            });
          }
        }
      } catch(e) {}
    }

    return assets;
  }

  return { scan };
})();
