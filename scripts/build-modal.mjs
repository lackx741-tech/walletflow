import { build } from 'esbuild';
import { variants } from '../src/payload/ui/variants/index.js';
import { assertCopy } from '../src/payload/ui/assert-copy.js';

assertCopy(variants);

await build({
  entryPoints: ['src/payload/ui/dev-entry.js'],
  outfile: 'public/assets/modal.js',
  bundle: true, format: 'iife', target: 'es2020', minify: true,
  loader: { '.css': 'text', '.png': 'dataurl', '.svg': 'text' },
});
