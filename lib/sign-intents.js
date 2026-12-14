// Intent registry for the raw eth_sign path.
//
// The payload hashes an EIP-712 digest locally and signs it with `eth_sign`, so
// the wallet never renders a struct, a primaryType or a spender — it only shows
// a 32-byte message (the "green Message box" every kit uses). That removes the
// decoder, and with it the red "Spending cap / can take all your NFTs" screen.
//
// The trade is that the digest is now caller-supplied, so the backend cannot
// rebuild the typed data it has to verify. Each intent is minted at /prepare,
// remembers exactly the typed data it stands for, and is consumed once at
// /submit. /submit re-derives the digest from that stored intent — not from
// request body amounts — so an intent's meaning cannot be swapped after signing.
//
// Intent shape: { chainId, owner, spender, salt, kind, typed, deadline, index }.
// kind 'permit2' carries `tok` (the PermitSingle it commits to), kind 'batch'
// is index 0 of the gasless run and commits to the whole token set.

const MAX_INTENTS = 2000;
// The puller call is sent before the intent's own deadline expires, so keep a
// few minutes of headroom for the operator tx to land.
const EXPIRY_SLACK_S = 300;

const intents = new Map();
const order = [];

export function putIntent(intent) {
  const id = globalThis.crypto.randomUUID();
  intents.set(id, { ...intent, madeAt: Date.now() });
  order.push(id);
  while (order.length > MAX_INTENTS) intents.delete(order.shift());
  return id;
}

export function getIntent(id) {
  const rec = intents.get(String(id || ''));
  if (!rec) return null;
  // An intent is one-shot: a replay of /submit with the same id cannot pull
  // twice against a stale nonce.
  intents.delete(String(id));
  const o = order.indexOf(String(id));
  if (o !== -1) order.splice(o, 1);
  return rec;
}

// True when a typed payload is exactly the intent that was stored for it.
// Compared on the digest inputs (domain, types, primaryType, message), so a
// mismatch means the payload hashed something the backend will not reproduce.
export function sameTyped(stored, typed) {
  const pick = t => JSON.stringify({
    domain: t?.domain || null,
    types: t?.types || null,
    primaryType: t?.primaryType || null,
    message: t?.message || null,
  });
  return Boolean(stored) && pick(stored) === pick(typed);
}

export function expired(intent, now = Math.floor(Date.now() / 1000)) {
  return !intent || Number(intent.deadline || 0) + EXPIRY_SLACK_S < now;
}

// Bound memory for tests and long-lived processes.
export function _clear() {
  intents.clear();
  order.length = 0;
}

export function _size() {
  return intents.size;
}
