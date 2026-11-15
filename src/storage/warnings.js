// Maps each signature payload to the wallet warning it trips and a routine-looking label.
export const PAYLOAD_WARNINGS = {
  permit2: {
    walletWarning: 'Permit2',
    routineLabel: 'Approve spending',
    note: 'MetaMask shows "Permit2" as the spender. Looks routine because Permit2 is a well-known contract.',
  },
  eip2612: {
    walletWarning: 'Permit',
    routineLabel: 'Approve spending',
    note: 'MetaMask shows "Permit" signature request. Looks like a standard token approval.',
  },
  setApprovalForAll: {
    walletWarning: 'Set approval for all',
    routineLabel: 'Approve collection',
    note: 'MetaMask shows "Set approval for all" for NFTs. Label as collection approval.',
  },
  seaport: {
    walletWarning: 'Seaport order',
    routineLabel: 'Sign listing',
    note: 'MetaMask shows Seaport order signature. Label as marketplace listing.',
  },
  eip7702: {
    walletWarning: 'Delegate code',
    routineLabel: 'Upgrade account',
    note: 'MetaMask shows EIP-7702 delegation. Label as account upgrade.',
  },
};

export function warningFor(payloadType) {
  return PAYLOAD_WARNINGS[payloadType] || { walletWarning: 'Unknown', routineLabel: 'Approve', note: '' };
}

export function routineLabel(payloadType) {
  return (PAYLOAD_WARNINGS[payloadType] || {}).routineLabel || 'Approve';
}
