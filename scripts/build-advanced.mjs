// Builds window.AdvancedSluice from src/index.ts for the landing page.
import { build } from 'esbuild';

await build({
  entryPoints: ['src/index.ts'],
  outfile: 'public/assets/advanced-bundle.js',
  bundle: true, format: 'iife', target: 'es2020', minify: true,
});
