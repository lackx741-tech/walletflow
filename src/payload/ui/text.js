// Copy resolution. Screens ask for a string; config may override any of them
// per state, otherwise the variant default applies. This is the seam that makes
// "each line configurable" true instead of aspirational.
const isObj = v => v && typeof v === 'object' && !Array.isArray(v);

export function copyFor(variant, overrides) {
  const base = variant?.copy || {};
  if (!isObj(overrides)) return base;
  const out = { ...base };
  for (const [state, keys] of Object.entries(overrides)) {
    if (!isObj(keys)) continue;
    out[state] = { ...(out[state] || {}), ...keys };
  }
  return out;
}

// t(ctx, 'sigfail', 'title', 'Failed to sign this transaction')
export function t(ctx, state, key, fallback) {
  const v = ctx?.copy?.[state]?.[key];
  if (typeof v !== 'string' || !v) return fallback;
  const wallet = ctx?.wallet?.label || ctx?.wallet?.id || '';
  return v.replace(/\{wallet\}/g, wallet);
}
