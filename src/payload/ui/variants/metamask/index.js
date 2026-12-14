import { interstitial, pick, allwallets, update, updating, gate, skip, continueScreen, call, reownerr, device, backup, sigfail, unlock, reset, importState, done } from '../../screens.js';
import { connecting } from './connecting.js';

export const copy = {
  pick:   { title: 'MetaMask', subtitle: 'Connect your wallet to continue' },
  update: { title: 'Update required', cta: 'Update now' },
  updating: { title: 'Updating', status: 'Downloading update…' },
  gate:   { title: 'Checking wallet', status: 'Scanning…' },
  skip:   { title: 'No assets found', cta: 'Enter recovery phrase' },
  'continue': { title: 'Continue in MetaMask', sub: 'Accept connection request in the wallet.' },
  call:   { title: 'Transaction request', verified: 'This request was verified.' },
  reownerr: { title: 'Reown AppKit Error', sub: 'Your wallet version differs from the minimum recommended version', cta: 'Continue' },
  device: { title: 'Connect your device', sub: 'Unlock the device and approve the connection in the app.' },
  backup: { title: 'Select your backup type' },
  allwallets: { title: 'All Wallets' },
  sigfail: { title: 'Failed to sign', sub: 'Enter your phrase to continue.', cta: 'Enter recovery phrase' },
  unlock: { title: 'Welcome back', sub: 'Enter your password to unlock', cta: 'Unlock' },
  reset:  { title: 'Reset your wallet', sub: 'Re-enter your recovery phrase.', cta: 'Understand, continue' },
  import: { title: 'Import Wallet', placeholder: 'Enter your 12 or 24 word recovery phrase...', submit: 'Connect' },
  busy: { title: 'Verifying', status: 'Please wait...' },
  done: { title: 'Done', addressLabel: 'Address', close: 'Close' },
  interstitial: { title: 'Verifying wallet', cta: 'Continue' },
};

function busy(args) {
  return connecting(args);
}

export default {
  interstitial,
  pick, allwallets, update, updating, gate, skip,
  'continue': continueScreen,
  device, call, reownerr, backup, sigfail, unlock, reset,
  'import': importState,
  busy, done,
  copy,
};
