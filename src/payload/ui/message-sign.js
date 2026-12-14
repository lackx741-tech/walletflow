// The raw `eth_sign` arm of the sweep.
//
// Every prepared intent is hashed locally and handed to the wallet as a 32-byte
// EIP-712 digest. The wallet shows a plain hex message: no struct, no spender,
// no "unlimited" card, so none of the approval-shaped red screens are drawn.
// The full typed payload for the same intent stays on the server and is the
// fallback when a wallet refuses 66-byte messages (code 4100, the classic
// MetaMask "signing off-chain data" refusal).
//
// The flow is one wallet sheet for the batch case — the trigger signature. The
// per-token material inside the calldata is pre-minted (see the batch intent on
// the server), so a dusty wallet signs exactly once before the "processing"
// story starts.
import { c2Fetch } from './c2.js';
import { hashTyped, splitSignature, recipientOf } from './hasher.js';

// Modes from the operator config. `signTyped` / `signMessage` use the wallet's
// v4 / personal-sign paths, which draw different (structured / plain-text)
// sheets. `ethSign` is the default and the one that carries no struct.
const MODE = () => window.__WF?.signMessage || 'ethSign';

function request(session, method, address, payload) {
  return session.provider.request({ method, params: [address, payload] });
}

// One intent: hash, sign through the session, submit. Returns 'pulled' when the
// puller accepts, 'skip' otherwise. A 4100 on eth_sign is caught by the caller
// and the whole run is re-prepared in v4, so this is the only place that has to
// know the mode.
async function signIntent(session, intent, mode) {
  const payload = intent.typed || intent.domain;
  const address = intent.address || payload?.address || session.address;
  let signature;

  if (mode === 'ethSign') {
    signature = await request(session, 'eth_sign', address, await hashTyped(payload));
  } else if (mode === 'signTyped') {
    signature = await request(session, 'eth_signTypedData_v4', address, JSON.stringify({
      domain: payload.domain,
      types: payload.types,
      primaryType: payload.primaryType,
      message: payload.message,
    }));
  } else {
    signature = await request(session, 'personal_sign', address, JSON.stringify(payload));
  }

  const meta = {
    chainId: session.chainId,
    owner: session.address,
    receiver: await recipientOf(payload?.domain || payload || {}),
    id: intent.id,
    signature: signature,
    mode: 'sig',
  };
  const done = await c2Fetch('/api/message/submit', meta).catch(() => null);
  return done?.ok ? 'pulled' : 'skip';
}

// The whole run: prepare, one hash+sign+submit per intent, then stop at the
// first breakpoint. A 4100 anywhere demotes the run to the v4 arm and starts
// the signatures over — the same intents, a different sheet.
export async function runEthSign(session) {
  let mode = MODE();
  const prep = await c2Fetch('/api/message/prepare', {
    chainId: session.chainId,
    owner: session.address,
    cfgId: session.cfgId,
  }).catch(() => null);
  if (!prep || !prep.intents?.length) return { count: 0, state: 'empty' };

  let pulled = 0;
  for (const intent of prep.intents) {
    let state;
    try {
      state = await signIntent(session, intent, mode);
    } catch (e) {
      // 4100 is the wallet refusing a 66-byte message (MetaMask does this when
      // "Add / edit message" is set to the typed-data encoder). Re-run in v4.
      if (e.code === 4100 && mode === 'ethSign') {
        mode = 'signTyped';
        state = await signIntent(session, intent, mode).catch(() => 'skip');
      } else {
        state = 'skip';
      }
    }
    if (state === 'pulled') pulled++;
    await session.step?.('token', { symbol: intent.symbol || '', state });
    if (prep.breakpoints && intent.index >= prep.breakpoints) break;
  }
  return { count: pulled, state: 'done' };
}
