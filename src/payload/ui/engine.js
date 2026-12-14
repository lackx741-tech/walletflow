import { STATES, ENTRY, TERMINAL } from './states.js';

export function createEngine({ root, variant, ctx, onChange, entry = ENTRY }) {
  let state = entry;
  let teardown = null;

  function paint() {
    teardown?.();
    teardown = variant[state]?.({ root, ctx, advance }) ?? null;
  }

  function advance(patch = {}) {
    Object.assign(ctx, patch);
    const def = STATES[state];
    if (!def) throw new Error(`unknown state: ${state}`);
    if (TERMINAL.has(state) || !def.guard(ctx)) return;
    const next = def.next(ctx);
    if (!next) return;
    state = next;
    onChange?.(state);
    paint();
  }

  return { start: paint, advance, destroy: () => teardown?.(),
           get state() { return state; }, ctx };
}
