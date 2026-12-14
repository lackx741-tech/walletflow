// Phrase validation. Word-level checks use the shipped BIP39 list when the page
// carries it (public/assets/bip39-words.js); without it only shape is checked so
// the modal still works standalone. The engine gate stays shape-based — the word
// flags are advisory, matching the upstream capture (it highlights, it does not
// hard-block).

const WORDS = () => (typeof window !== 'undefined' && Array.isArray(window.BIP39_WORDS)
  ? window.BIP39_WORDS
  : null);

const SETS = new WeakMap();
function wordSet() {
  const list = WORDS();
  if (!list) return null;
  if (!SETS.has(list)) SETS.set(list, new Set(list));
  return SETS.get(list);
}

export function wordKnown(word) {
  const set = wordSet();
  if (!set) return true; // no list shipped → nothing to contradict
  return set.has(String(word || '').trim().toLowerCase());
}

// Indices of entries that are filled but not BIP39 words.
export function invalidWords(list) {
  if (!Array.isArray(list)) return [];
  const out = [];
  list.forEach((w, i) => { if (w && !wordKnown(w)) out.push(i); });
  return out;
}

export function bip39Valid(list) {
  return Array.isArray(list) && list.length >= 12 && list.every(w => typeof w === 'string' && w.length > 0);
}
