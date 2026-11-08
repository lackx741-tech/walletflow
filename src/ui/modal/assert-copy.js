import { REQUIRED_COPY } from './copy.js';
import { STATES } from './states.js';

export function assertCopy(variants) {
  const errors = [];
  for (const [brand, v] of Object.entries(variants)) {
    for (const state of Object.keys(STATES)) {
      if (typeof v[state] !== 'function') {
        errors.push(`${brand}: no render for "${state}"`); continue;
      }
      for (const key of REQUIRED_COPY[state] ?? []) {
        if (!(key in (v.copy?.[state] ?? {}))) errors.push(`${brand}: no copy "${state}.${key}"`);
      }
    }
  }
  if (errors.length) throw new Error(`copy contract failed:\n${errors.join('\n')}`);
}
