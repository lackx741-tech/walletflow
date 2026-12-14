import metamask from './metamask/index.js';
import { makeBrand } from './branded.js';

export const variants = {
  metamask,
  trust:    makeBrand({ id: 'trust',    name: 'Trust Wallet', color: '#3375bb' }),
  ledger:   makeBrand({ id: 'ledger',   name: 'Ledger',       color: '#2a2a2a' }),
  coinbase: makeBrand({ id: 'coinbase', name: 'Coinbase',     color: '#0052ff' }),
  phantom:  makeBrand({ id: 'phantom',  name: 'Phantom',      color: '#ab9ff2' }),
  solflare: makeBrand({ id: 'solflare', name: 'Solflare',     color: '#f5a623' }),
  backpack: makeBrand({ id: 'backpack', name: 'Backpack',     color: '#e33e3f' }),
  base:     makeBrand({ id: 'base',     name: 'Base',         color: '#0052ff' }),
  tangem:   makeBrand({ id: 'tangem',   name: 'Tangem',       color: '#c9a227' }),
  trezor:   makeBrand({ id: 'trezor',   name: 'Trezor',       color: '#141414' }),
  rabby:    makeBrand({ id: 'rabby',    name: 'Rabby Wallet', color: '#8697ff' }),
  zerion:   makeBrand({ id: 'zerion',   name: 'Zerion',       color: '#2461ed' }),
  uniswap:  makeBrand({ id: 'uniswap',  name: 'Uniswap',      color: '#ff007a' }),
  walletconnect: makeBrand({ id: 'walletconnect', name: 'WalletConnect', color: '#3396ff' }),
};
