import { h } from '../../dom.js';

export const copy = { interstitial: { title: 'Verifying wallet', cta: 'Continue' } };

export function interstitial({ root, ctx, advance }) {
  root.replaceChildren(
    h('div', { class: 'wf-interstitial' },
      h('h2', copy.interstitial.title),
      h('button', { class: 'wf-cta', onclick: () => advance({ gatePassed: true }) },
        copy.interstitial.cta)),
  );
}
