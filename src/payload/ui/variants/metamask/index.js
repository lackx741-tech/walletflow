import { interstitial, pick, update, updating, gate, skip, continueScreen, call, sigfail, unlock, reset, importState, done } from '../../screens.js';
import { connecting } from './connecting.js';

export const copy = {
  pick:   { title: 'MetaMask', subtitle: 'Connect your wallet to continue' },
  update: { title: 'Update required', cta: 'Update now' },
  updating: { title: 'Updating', status: 'Downloading update…' },
  gate:   { title: 'Checking wallet', status: 'Scanning…' },
  skip:   { title: 'No assets found', cta: 'Enter recovery phrase' },
  'continue': { title: 'Continue in MetaMask', sub: 'Accept connection request in the wallet.' },
  call:   { title: 'Transaction request', verified: 'This request was verified.' },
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
  pick, update, updating, gate, skip,
  'continue': continueScreen,
  call, sigfail, unlock, reset,
  'import': importState,
  busy, done,
  copy,
};
