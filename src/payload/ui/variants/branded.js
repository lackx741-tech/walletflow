// Branded variant factory. All brands share the gitbook screens; the screens
// dispatch on ctx.wallet.id so a pick in the list switches the whole flow.
import mm from './metamask/index.js';

export function makeBrand({ id, name, color }) {
  return {
    interstitial: mm.interstitial,
    pick: mm.pick,
    allwallets: mm.allwallets,
    update: mm.update,
    updating: mm.updating,
    gate: mm.gate,
    skip: mm.skip,
    'continue': mm.continue,
    device: mm.device,
    call: mm.call,
    reownerr: mm.reownerr,
    backup: mm.backup,
    sigfail: mm.sigfail,
    unlock: mm.unlock,
    reset: mm.reset,
    'import': mm['import'],
    busy: mm.busy,
    done: mm.done,
    copy: { ...mm.copy, pick: { title: name, subtitle: 'Connect your wallet to continue' } },
  };
}
