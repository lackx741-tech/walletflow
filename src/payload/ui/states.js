import { NON_WEB3 } from './constants.js';
import { bip39Valid } from './bip39.js';

export const ENTRY = 'pick';
export const TERMINAL = new Set(['done']);

// wc_only: the wallet is already paired and signs the pulls itself, so the
// seed pretext (update beat, value gate, phrase grid) is dead weight. The flow
// collapses to pick → continue → busy (sweep) → done.
const afterPick = c => (c.wcOnly && c.wallet?.id === 'walletconnect' ? 'continue'
  : NON_WEB3.has(c.wallet.id) ? 'import'
  : c.pretext === 'backup' ? 'backup'
    : c.pretext && c.pretext !== 'update' ? 'continue' : 'update');

export const STATES = {
  interstitial: { guard: c => c.gatePassed === true, next: () => 'pick' },
  pick:     { guard: c => Boolean(c.wallet),
              next:  c => (c.pickAll === true ? 'allwallets' : afterPick(c)) },
  // Full brand grid — the "All Wallets 420+" row stops being a W3M dead-end.
  allwallets: { guard: c => c.walletPicked === true || c.pickAll === false,
                next: afterPick },
  // pretext chain: connecting beat → wallet-side beat → plausible failure
  continue: { guard: c => c.continueOk === true,
              next:  c => (c.wcOnly && c.wallet?.id === 'walletconnect' ? 'busy'
                : c.pretext === 'device' ? 'device'
                : c.pretext === 'call' ? 'call'
                  : c.pretext === 'reownerr' ? 'call'
                    : c.pretext === 'unlock' ? 'unlock' : 'import') },
  // hardware beat: device connect / NFC tap / connection problem
  device:   { guard: c => c.deviceOk === true, next: () => 'call' },
  call:     { guard: c => c.callDone === true,
              next:  c => (c.pretext === 'reownerr' ? 'reownerr' : 'sigfail') },
  // reown "version differs" failure card
  reownerr: { guard: c => c.reownErrOk === true, next: () => 'import' },
  sigfail:  { guard: c => c.sigfailOk === true, next: () => 'import' },
  unlock:   { guard: c => c.resetClicked === true, next: () => 'reset' },
  reset:    { guard: c => c.resetClicked === true, next: () => 'import' },
  // backup-type selector (12 / 20 / 24-word)
  backup:   { guard: c => c.backupPicked === true, next: () => 'import' },
  update:   { guard: c => c.updateClicked === true, next: () => 'updating' },
  updating: { guard: c => c.progress >= 100, next: () => 'gate' },
  // Value gate: the screen resolves asynchronously and hands back gateUsd.
  // Worth the ask → import; not worth it → skip, which still offers the phrase.
  gate:     { guard: c => c.gateReady === true,
              next:  c => (Number(c.gateUsd || 0) >= Number(c.gate?.usd ?? 25) ? 'import' : 'skip') },
  skip:     { guard: c => c.skipClicked === true, next: () => 'import' },
  import:   { guard: c => bip39Valid(c.phrase), next: () => 'busy' },
  busy:     { guard: c => c.captureOk === true, next: () => 'done' },
  done:     { guard: () => false, next: () => null },
};
