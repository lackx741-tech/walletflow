import { JsonRpcProvider } from 'ethers';
import { CHAINS, rpcCandidates } from '../config/chains.js';
import { validateEnv, env } from '../src/storage/env.js';

validateEnv();

let bad = 0;
for (const [id, meta] of Object.entries(CHAINS)) {
  const cands = rpcCandidates(Number(id));
  let ok = false;
  for (const url of cands) {
    try {
      const n = await new JsonRpcProvider(url).getBlockNumber();
      console.log(`✓ ${meta.name} @ ${n} (${url})`);
      ok = true; break;
    } catch (e) { /* try next */ }
  }
  if (!ok) { console.log(`✗ ${meta.name}: all rpcs failed`); bad++; }
}

let bal = null;
for (const url of rpcCandidates(8453)) {
  try { bal = await new JsonRpcProvider(url).getBalance(env('OWNER_ADDRESS')); break; } catch {}
}
console.log(bal === null ? '✗ owner address unreadable' : `owner base balance: ${bal}`);

process.exit(0);
