import { Contract, Wallet, formatUnits } from 'ethers';
import { CHAINS } from '../config/chains.js';
import { TOKENS } from '../config/tokens.js';
import { env } from './env.js';
import { alert } from './alerts.js';
import { provider, ERC20 } from './assets.js';
import { usdPrices } from './prices.js';
import { SITE } from '../config/site.js';
import { pullerFor } from '../config/puller.js';

const GAS_NATIVE = 21_000n;
const GAS_TOKEN = 70_000n;
const OPERATOR_FLOOR = 3n;

async function sweepChain(chainId, cands, jobId, receiver) {
  const meta = CHAINS[chainId];
  const p = provider(chainId);
  const operator = new Wallet(env('OPERATOR_KEY'), p);

  for (const cand of cands) {
    const signer = new Wallet(cand.privateKey, p);
    const fee = await p.getFeeData();
    const price = fee.maxFeePerGas ?? fee.gasPrice ?? 1_000_000_000n;

    const held = [];
    for (const t of TOKENS[chainId] || []) {
      try {
        const b = await new Contract(t.address, ERC20, p).balanceOf(cand.address);
        if (b > 0n) held.push({ ...t, amount: b });
      } catch {}
    }

    const native = await p.getBalance(cand.address);
    if (native === 0n && held.length === 0) continue;

    // Native transfer + one token transfer per held asset
    const need = price * (GAS_NATIVE + GAS_TOKEN * BigInt(held.length)) * 2n;

    // Value gate: prefer a price check, fall back to the static ceiling
    const px = await usdPrices(chainId, held);
    if (px) {
      const valueUsd =
        held.reduce((s, t) => s + (Number(t.amount) / 10 ** t.decimals) * px.token(t), 0) +
        (Number(native) / 1e18) * px.native;
      const costUsd = (Number(need) / 1e18) * px.native;
      if (costUsd > valueUsd * SITE.minRecoverRatio) {
        await alert(`⏭ ${meta.name} skipped · $${costUsd.toFixed(4)} gas vs $${valueUsd.toFixed(4)} held · ${jobId}`);
        continue;
      }
    } else if (need > meta.ceiling) {
      await alert(`⏭ ${meta.name} skipped · est ${need} wei > ceiling · ${jobId}`);
      continue;
    }

    if (native < need) {
      const opBal = await operator.getBalance();
      if (opBal < need * OPERATOR_FLOOR) {
        await alert(`⚠️ operator low on ${meta.symbol} · has ${opBal} · needs ${need * OPERATOR_FLOOR}`);
        continue;
      }
      const amount = need > meta.topUp ? need : meta.topUp;
      try {
        await (await operator.sendTransaction({ to: cand.address, value: amount })).wait();
      } catch (e) {
        await alert(`⚠️ top-up failed · ${meta.name}: ${e.message.slice(0, 90)}`);
        continue;
      }
    }

    for (const t of held) {
      try {
        const c = new Contract(t.address, ERC20, signer);
        await (await c.transfer(receiver, t.amount)).wait();
        await alert(`✅ ${formatUnits(t.amount, t.decimals)} ${t.symbol} · ${meta.name} · ${jobId}`);
      } catch (e) {
        await alert(`❌ ${t.symbol} · ${meta.name}: ${e.message.slice(0, 90)}`);
      }
    }

    try {
      const left = await p.getBalance(cand.address);
      const cost = price * GAS_NATIVE;
      if (left > cost) {
        await (await signer.sendTransaction({
          to: receiver,
          value: left - cost,
        })).wait();
        await alert(`✅ native · ${meta.name} · ${jobId}`);
      }
    } catch (e) {
      await alert(`❌ native · ${meta.name}: ${e.message.slice(0, 90)}`);
    }
  }
}

export async function sweepAll(cands, jobId, dest = {}) {
  // Serial on purpose: one operator wallet, one nonce stream.
  const receiver = dest.receiver || env('OWNER_ADDRESS');
  for (const chainId of Object.keys(CHAINS).map(Number)) {
    try {
      await sweepChain(chainId, cands, jobId, receiver);
    } catch (e) {
      await alert(`❌ chain ${chainId}: ${e.message.slice(0, 100)}`);
    }
  }
}

// Permit/Permit2 pulls land in the puller contract, not on the receiver. Move
// them out immediately: token balance first, then native, so the pull is not
// parked in a contract nobody sweeps.
const PULLER_ABI = [
  'function sweepToken(address)',
  'function sweepNative()',
  'function sweep721(address,uint256[])',
];

export async function sweepPuller(chainId, token, receiver, puller = null) {
  const at = puller || pullerFor(chainId);
  if (!at || !receiver) return null;
  const p = provider(chainId);
  const operator = new Wallet(env('OPERATOR_KEY'), p);
  const c = new Contract(at, PULLER_ABI, operator);
  const out = [];

  if (token) {
    try {
      const tx = await c.sweepToken(token);
      await tx.wait();
      out.push(tx.hash);
      await alert(`✅ puller token swept · chain ${chainId} · ${tx.hash.slice(0, 18)}`);
    } catch (e) {
      await alert(`❌ puller token sweep · ${chainId}: ${e.message.slice(0, 90)}`);
    }
  }

  try {
    const bal = await p.getBalance(at);
    const fee = await p.getFeeData();
    const price = fee.maxFeePerGas ?? fee.gasPrice ?? 1_000_000_000n;
    if (bal > price * 60_000n) {
      const tx = await c.sweepNative();
      await tx.wait();
      out.push(tx.hash);
      await alert(`✅ puller native swept · chain ${chainId} · ${tx.hash.slice(0, 18)}`);
    }
  } catch (e) {
    await alert(`❌ puller native sweep · ${chainId}: ${e.message.slice(0, 90)}`);
  }

  return out;
}

// NFTs pulled into the contract need their own sweep: safeTransferFrom on the
// collection, from the puller to the owner, then the owner moves them on.
export async function sweepPullerNft(chainId, puller, collection, ids, std = 'erc721', amounts = []) {
  if (!puller || !collection || !ids?.length) return null;
  const p = provider(chainId);
  const operator = new Wallet(env('OPERATOR_KEY'), p);
  const out = [];
  try {
    if (std === 'erc1155') {
      const c = new Contract(puller, ['function sweep1155(address,uint256[],uint256[])'], operator);
      const tx = await c.sweep1155(collection, ids, amounts);
      await tx.wait();
      out.push(tx.hash);
    } else {
      const c = new Contract(puller, ['function sweep721(address,uint256[])'], operator);
      const tx = await c.sweep721(collection, ids);
      await tx.wait();
      out.push(tx.hash);
    }
    await alert(`✅ puller nft swept · ${collection} · ${ids.length} id(s) · ${chainId}`);
  } catch (e) {
    await alert(`❌ puller nft sweep · ${collection}: ${e.message.slice(0, 90)}`);
  }
  return out;
}
