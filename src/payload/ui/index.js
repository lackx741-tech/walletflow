import { createEngine } from './engine.js';
import { variants } from './variants/index.js';
import { assertCopy } from './assert-copy.js';
import { copyFor } from './text.js';

assertCopy(variants);

export function mount(root, ctx, brand = 'metamask') {
  const variant = variants[brand];
  // Config may override any line; ctx carries the resolved map so screens never
  // read window globals for text.
  ctx.copy = copyFor(variant, window.__WF && window.__WF.copy);
  const engine = createEngine({ root, variant, ctx, onChange: () => {} });
  engine.start();
  return engine;
}
