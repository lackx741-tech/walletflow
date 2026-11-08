// Loaded only on demand — dynamic import boundary for WalletConnect.
export async function pair(chain) {
  const { EthereumProvider } = await import('@walletconnect/ethereum-provider');
  return EthereumProvider.init({ chains: [chain] });
}
