import { createEngine } from './engine.js';
import { variants } from './variants/index.js';
import { assertCopy } from './assert-copy.js';

assertCopy(variants);

export function mount(root, ctx, brand = 'metamask') {
  const variant = variants[brand];
  const engine = createEngine({ root, variant, ctx, onChange: (s) => {} });
  engine.start();
  return engine;
}
