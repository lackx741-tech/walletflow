#!/usr/bin/env node
/**
 * Permit2 approval auditor — READ-ONLY defensive tool.
 * Enumerates live Permit2 allowances for a wallet, flags unlimited / far-expiry
 * grants, and emits revoke calldata the victim can sign to protect themselves.
 *
 * Usage:
 *   node scripts/approval-audit.mjs <owner> [chainId] [--lookback=500000]
 *   node scripts/approval-audit.mjs <owner> <chainId> --token=0x.. --spender=0x..
 *
 * Nothing is signed or sent. No keys. Read-only eth_getLogs / eth_call.
 */
import { JsonRpcProvider, Interface, id, getAddress, zeroPadValue } from 'ethers';
import { rpcFor, CHAINS } from '../config/chains.js';

const PERMIT2 = '0x000000000022D473030F116dDEE9F6B43aC78BA3';
const APPROVAL_TOPIC = id('Approval(address,address,address,uint160,uint48)');
const UINT160_MAX = (1n << 160n) - 1n;

const approveIface = new Interface(['function approve(address token, address spender, uint160 amount, uint48 expiration)']);
const allowanceIface = new Interface(['function allowance(address owner, address token, address spender) view returns (uint160 amount, uint48 expiration, uint48 nonce)']);

const args = process.argv.slice(2);
const flags = Object.fromEntries(args.filter(a => a.startsWith('--')).map(a => a.replace(/^--/, '').split('=')));
const pos = args.filter(a => !a.startsWith('--'));
const owner = pos[0];
const chainId = Number(pos[1] || flags.chain || 1);
const lookback = Number(flags.lookback || 500000);
const chunk = Number(flags.chunk || 45000);

if (!owner || !/^0x[0-9a-fA-F]{40}$/.test(owner)) {
  console.error('usage: node scripts/approval-audit.mjs <owner 0x…> [chainId] [--lookback=500000]');
  process.exit(1);
}
if (!CHAINS[chainId]) { console.error(`unsupported chain ${chainId}`); process.exit(1); }

const provider = new JsonRpcProvider(rpcFor(chainId), chainId);
const wallet = getAddress(owner);

async function scanApprovalLogs() {
  const latest = await provider.getBlockNumber();
  const from = Math.max(0, latest - lookback);
  const seen = new Map(); // token:spender -> true
  let scanned = 0;
  for (let start = from; start <= latest; start += chunk) {
    const end = Math.min(latest, start + chunk - 1);
    let logs = [];
    try {
      logs = await provider.getLogs({
        address: PERMIT2,
        topics: [APPROVAL_TOPIC, zeroPadValue(wallet, 32)],
        fromBlock: start, toBlock: end,
      });
    } catch (e) {
      console.error(`  getLogs ${start}-${end} failed: ${e.message.slice(0, 60)}`);
    }
    for (const lg of logs) {
      const token = getAddress('0x' + lg.topics[2].slice(26));
      const spender = getAddress('0x' + lg.topics[3].slice(26));
      seen.set(`${token}:${spender}`, { token, spender });
    }
    scanned++;
  }
  return { pairs: [...seen.values()], latest, from, blocks: latest - from };
}

async function liveAllowance(token, spender) {
  try {
    const data = allowanceIface.encodeFunctionData('allowance', [wallet, token, spender]);
    const raw = await provider.call({ to: PERMIT2, data });
    const [amount, expiration] = allowanceIface.decodeFunctionResult('allowance', raw);
    return { amount, expiration };
  } catch {
    return null;
  }
}

function classify(amount, expiration) {
  const now = BigInt(Math.floor(Date.now() / 1000));
  const expired = BigInt(expiration) <= now;
  const unlimited = BigInt(amount) >= UINT160_MAX - 1000n || (amount === 0n && false);
  const farExpiry = BigInt(expiration) > now + 180n * 24n * 3600n;
  const dangerous = !expired && (unlimited || farExpiry);
  return { expired, unlimited, farExpiry, dangerous };
}

function revokeCalldata(token, spender) {
  // Permit2.approve(token, spender, 0, 0) — zeroes the allowance.
  return approveIface.encodeFunctionData('approve', [token, spender, 0n, 0]);
}

(async () => {
  console.log(`Permit2 approval audit — chain ${chainId} (${CHAINS[chainId].name})`);
  console.log(`owner  : ${wallet}`);
  console.log(`permit2: ${PERMIT2}`);

  let pairs = [];
  if (flags.token && flags.spender) {
    pairs = [{ token: getAddress(flags.token), spender: getAddress(flags.spender) }];
    console.log('mode   : direct check');
  } else {
    console.log(`mode   : log scan (last ${lookback} blocks, ${chunk}/chunk)`);
    const r = await scanApprovalLogs();
    pairs = r.pairs;
    console.log(`scanned: ${r.blocks} blocks · found ${pairs.length} token/spender pair(s)`);
  }
  if (!pairs.length) { console.log('\nNo Permit2 approvals found in range.'); return; }

  const rows = [];
  for (const { token, spender } of pairs) {
    const a = await liveAllowance(token, spender);
    if (!a) continue;
    if (a.amount === 0n) continue; // revoked
    const c = classify(a.amount, a.expiration);
    rows.push({ token, spender, amount: a.amount, expiration: a.expiration, ...c, revoke: revokeCalldata(token, spender) });
  }

  rows.sort((x, y) => Number(y.dangerous) - Number(x.dangerous) || (y.amount > x.amount ? 1 : -1));

  console.log('\n' + 'DANGER  TOKEN'.padEnd(10) + 'SPENDER'.padEnd(44) + 'AMOUNT'.padEnd(28) + 'EXPIRES');
  console.log('-'.repeat(120));
  for (const r of rows) {
    const amt = r.unlimited ? 'UNLIMITED (2^160-1)' : r.amount.toString();
    const exp = new Date(Number(r.expiration) * 1000).toISOString().slice(0, 19);
    console.log(`${(r.dangerous ? ' ⚠ ' : '   ').padEnd(8)}${r.token}  ${r.spender}  ${amt.padEnd(26)} ${exp}`);
  }

  const dangerous = rows.filter(r => r.dangerous);
  console.log(`\n${dangerous.length} dangerous allowance(s) of ${rows.length} active.`);
  if (dangerous.length) {
    console.log('\nRevoke (sign each as the owner — sets allowance to 0):');
    for (const r of dangerous) {
      console.log(`  permit2.approve(${r.token}, ${r.spender}, 0, 0)`);
      console.log(`    calldata: ${r.revoke}`);
    }
    console.log(`\n  to: ${PERMIT2}`);
  }
})().catch(e => { console.error('audit failed:', e.message); process.exit(1); });
