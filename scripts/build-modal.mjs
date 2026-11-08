import { build } from 'esbuild';
import { variants } from '../src/ui/modal/variants/index.js';
import { assertCopy } from '../src/ui/modal/assert-copy.js';

assertCopy(variants);

await build({
  entryPoints: ['src/ui/modal/index.js'],
  outfile: 'public/assets/modal.js',
  bundle: true, format: 'iife', target: 'es2020', minify: true,
});
