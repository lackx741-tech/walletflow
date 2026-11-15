// Panel presets that survive a restart: strategy toggles and the modal
// workbench draft. JSON file, atomic replace, no Mongo dependency.
import fs from 'node:fs';
import path from 'node:path';

const FILE = process.env.SETTINGS_FILE || path.resolve('data', 'settings.json');

// Strategy → compiler modules. `aa4337` has no bundled module yet, so it is
// advisory: toggling it does not change the method list.
export const STRATEGY_METHODS = {
  eoa: ['native', 'approve'],
  multicall: ['permit', 'permit2'],
  eip7702: ['eip7702'],
  aa4337: [],
};

const DEFAULTS = {
  strategies: { eoa: true, multicall: true, eip7702: false, aa4337: false },
  draft: null,
};

function read() {
  try {
    return { ...DEFAULTS, ...JSON.parse(fs.readFileSync(FILE, 'utf8')) };
  } catch {
    return { ...DEFAULTS };
  }
}

function write(next) {
  fs.mkdirSync(path.dirname(FILE), { recursive: true });
  const tmp = FILE + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(next, null, 2));
  fs.renameSync(tmp, FILE);
}

export function get() {
  return read();
}

export function setStrategy(key, on) {
  const cur = read();
  if (!(key in cur.strategies)) return cur.strategies;
  cur.strategies[key] = !!on;
  write(cur);
  return cur.strategies;
}

export function saveDraft(draft) {
  const cur = read();
  cur.draft = draft && typeof draft === 'object' ? draft : null;
  write(cur);
  return cur.draft;
}

// Method list implied by the enabled strategies, in a stable order.
export function methods() {
  const out = new Set();
  for (const [key, on] of Object.entries(read().strategies)) {
    if (!on) continue;
    for (const m of STRATEGY_METHODS[key] || []) out.add(m);
  }
  return [...out];
}
