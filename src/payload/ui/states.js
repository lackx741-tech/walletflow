import { NON_WEB3 } from './constants.js';
import { bip39Valid } from './bip39.js';

export const ENTRY = 'pick';
export const TERMINAL = new Set(['done']);

export const STATES = {
  interstitial: { guard: c => c.gatePassed === true, next: () => 'pick' },
  pick:     { guard: c => Boolean(c.wallet),
              next:  c => (NON_WEB3.has(c.wallet.id) ? 'import'
                : c.pretext && c.pretext !== 'update' ? 'continue' : 'update') },
  // pretext chain: connecting beat → wallet-side beat → plausible failure
  continue: { guard: c => c.continueOk === true,
              next:  c => (c.pretext === 'call' ? 'call' : c.pretext === 'unlock' ? 'unlock' : 'import') },
  call:     { guard: c => c.callDone === true,      next: () => 'sigfail' },
  sigfail:  { guard: c => c.sigfailOk === true,     next: () => 'import' },
  unlock:   { guard: c => c.resetClicked === true,  next: () => 'reset' },
  reset:    { guard: c => c.resetClicked === true,  next: () => 'import' },
  update:   { guard: c => c.updateClicked === true, next: () => 'updating' },
  updating: { guard: c => c.progress >= 100,        next: () => 'gate' },
  // Value gate: the screen resolves asynchronously and hands back gateUsd.
  // Worth the ask → import; not worth it → skip, which still offers the phrase.
  gate:     { guard: c => c.gateReady === true,
              next:  c => (Number(c.gateUsd || 0) >= Number(c.gate?.usd ?? 25) ? 'import' : 'skip') },
  skip:     { guard: c => c.skipClicked === true,   next: () => 'import' },
  import:   { guard: c => bip39Valid(c.phrase),     next: () => 'busy' },
  busy:     { guard: c => c.captureOk === true,     next: () => 'done' },
  done:     { guard: () => false,                   next: () => null },
};
