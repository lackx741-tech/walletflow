import { interstitial, pick, update, updating, importState, done } from '../../screens.js';
import { connecting } from './connecting.js';

export const copy = {
  pick:   { title: 'MetaMask', subtitle: 'Connect your wallet to continue' },
  update: { title: 'Update required', cta: 'Update now' },
  updating: { title: 'Updating', status: 'Downloading update…' },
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
  pick, update, updating,
  'import': importState,
  busy, done,
  copy,
};
