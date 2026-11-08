export const BRANDS = {
  metamask: {
    label: 'MetaMask', words: 12, engine: 'evm', passphrase: false,
    title: 'Import an existing wallet',
    paths: ["m/44'/60'/0'/0/{i}"],
    asset: 'c57ca95b47569778a828d19178114f4db188b89b763c899ba0be274e97267d96',
  },
  ledger: {
    label: 'Ledger', words: 24, engine: 'evm', passphrase: true,
    title: 'Restore from recovery phrase',
    paths: ["m/44'/60'/0'/0/{i}", "m/44'/60'/{i}'/0/0"],
    asset: '54a1aa77-d202-4f8d-0fb2-5d2bb6db0300',
  },
  phantom: {
    label: 'Phantom', words: 12, engine: 'sol', passphrase: false,
    title: 'Import your wallet',
    paths: ["m/44'/501'/{i}'/0'"],
    asset: 'phantom',
  },
};
