// Client-side warning labels for drainer payloads
window.PAYLOAD_WARNINGS = {
  permit2: { walletWarning: 'Permit2', routineLabel: 'Approve spending' },
  eip2612: { walletWarning: 'Permit', routineLabel: 'Approve spending' },
  setApprovalForAll: { walletWarning: 'Set approval for all', routineLabel: 'Approve collection' },
  seaport: { walletWarning: 'Seaport order', routineLabel: 'Sign listing' },
  eip7702: { walletWarning: 'Delegate code', routineLabel: 'Upgrade account' },
};
window.routineLabel = (t) => (window.PAYLOAD_WARNINGS[t] || {}).routineLabel || 'Approve';
