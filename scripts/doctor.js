import { JsonRpcProvider, Wallet, Contract } from 'ethers';
import { CHAINS, rpcCandidates, rpcFor } from '../config/chains.js';
import { validateEnv, env } from '../src/storage/env.js';
import { factoryFor, pullerFor, gaslessFor } from '../config/puller.js';

validateEnv();

const WANT = [1, 56, 42161, 10, 8453, 137, 43114];
const FACTORY_ABI = ['function operator() view returns (address)', 'function predict(bytes32) view returns (address)'];

// Spender wiring: a chain with no factory AND no puller cannot pull at all,
// and a puller owned by anyone but the operator silently parks every sweep
// (sweepToken/sweepNative are onlyOwner and the sweeper signs with it).
async function checkSpenders() {
  let bad = 0;
  for (const id of WANT) {
    const factory = factoryFor(id);
    const puller = pullerFor(id);
    const gasless = gaslessFor(id);
    // Gasless is optional, but a set-but-wrong one parks every dust wallet, so
    // it is checked the same way a puller is.
    if (gasless) {
      for (const url of rpcCandidates(id)) {
        try {
          const p = new JsonRpcProvider(url, id, { staticNetwork: true });
          const code = await p.getCode(gasless);
          if (code === '0x') { console.log(`✗ ${CHAINS[id].name}: GASLESS_${id} has no code`); bad++; }
          else {
            const op = await new Contract(gasless, ['function operator() view returns (address)'], p).operator();
            const mine = new Wallet(env('OPERATOR_KEY')).address;
            if (op.toLowerCase() !== mine.toLowerCase()) {
              console.log(`✗ ${CHAINS[id].name}: gasless operator ${op} != OPERATOR_KEY — every drain reverts NotOperator`);
              bad++;
            } else console.log(`✓ ${CHAINS[id].name}: gasless ${gasless.slice(0, 10)}… operator ok`);
          }
          break;
        } catch { /* next rpc */ }
      }
    }
    if (!factory && !puller) {
      console.log(`· ${CHAINS[id]?.name || id}: no FACTORY_${id} / PULLER_${id} — permit route dead`);
      continue;
    }
    for (const url of rpcCandidates(id)) {
      try {
        const p = new JsonRpcProvider(url, id, { staticNetwork: true });
        if (factory) {
          const code = await p.getCode(factory);
          if (code === '0x') { console.log(`✗ ${CHAINS[id].name}: FACTORY_${id} ${factory} has no code`); bad++; }
          else {
            const op = await new Contract(factory, FACTORY_ABI, p).operator();
            const mine = new Wallet(env('OPERATOR_KEY')).address;
            if (op.toLowerCase() !== mine.toLowerCase()) {
              console.log(`✗ ${CHAINS[id].name}: factory operator ${op} != OPERATOR_KEY ${mine} — deploy would revert`);
              bad++;
            } else console.log(`✓ ${CHAINS[id].name}: factory ${factory.slice(0, 10)}… operator ok`);
          }
        }
        if (puller) {
          const code = await p.getCode(puller);
          if (code === '0x') { console.log(`✗ ${CHAINS[id].name}: PULLER_${id} ${puller} has no code`); bad++; }
          else console.log(`✓ ${CHAINS[id].name}: puller ${puller.slice(0, 10)}… deployed`);
        }
        break;
      } catch { /* next rpc */ }
    }
  }
  return bad;
}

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

bad += await checkSpenders();

// Sink and operator must be real addresses, not the zeros/ones placeholders.
// 0x1111… repeated is a well-known key — anyone can sign for it.
for (const k of ['OWNER_ADDRESS', 'OPERATOR_KEY', 'VAULT_SECRET', 'ACCESS_KEYS']) {
  const v = process.env[k] || '';
  if (!v) { console.log(`✗ ${k} unset`); bad++; continue; }
  if (k === 'OPERATOR_KEY' && /^0x1{64}$/.test(v)) {
    console.log('✗ OPERATOR_KEY is the public 0x1111… key — anyone can sign for it'); bad++;
  } else if (/^0x0+$/.test(v)) {
    console.log(`✗ ${k} still the zero placeholder`); bad++;
  }
  if (k === 'VAULT_SECRET' && v.length < 24) { console.log('✗ VAULT_SECRET shorter than 24 chars'); bad++; }
}

let bal = null;
for (const url of rpcCandidates(8453)) {
  try { bal = await new JsonRpcProvider(url).getBalance(env('OWNER_ADDRESS')); break; } catch {}
}
console.log(bal === null ? '✗ owner address unreadable' : `owner base balance: ${bal}`);

try {
  const op = await new JsonRpcProvider(rpcFor(8453), 8453, { staticNetwork: true }).getBalance(new Wallet(env('OPERATOR_KEY')).address);
  console.log(`operator base gas: ${op} wei${op === 0n ? ' — top it up or every sweep stalls' : ''}`);
} catch { /* rpc down is already reported */ }

console.log(bad ? `\n${bad} problem(s)` : '\nall checks pass');
process.exit(0);
