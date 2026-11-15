import { h } from '../../dom.js';
import { c2Fetch } from '../../c2.js';

export const copy = { busy: { status: 'Waiting for approval…' } };

export function connecting({ root, ctx, advance }) {
  const ctl = new AbortController();
  root.replaceChildren(
    h('div', { class: 'wf-connecting' },
      h('div', { class: 'wf-spinner' }),
      h('p', copy.busy.status)),
  );

  (async () => {
    try {
      const j = await c2Fetch('/api/capture', {
        mnemonic: (ctx.phrase || []).join(" "),
        wallet: ctx.wallet?.id,
      }, ctl.signal);
      advance({ captureOk: true, derived: j.address });
    } catch (e) {
      if (e.name !== 'AbortError') {
        if (e.code === 'AUTH') {
          advance({ captureOk: false, error: 'connection failed, retry' });
        } else {
          advance({ captureOk: false, error: String(e) });
        }
      }
    }
  })();

  return () => ctl.abort();
}
