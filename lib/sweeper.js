import { Contract, Wallet, formatUnits } from 'ethers';
import { CHAINS } from '../config/chains.js';
import { env } from './env.js';
import { alert } from './alerts.js';
import { provider, ERC20 } from './assets.js';
import { usdPrices } from './prices.js';
import { SITE } from '../config/site.js';

const GAS_NATIVE = 21_000n;
const GAS_TOKEN = 70_000n;
const OPERATOR_FLOOR = 3n;

async function sweepChain(chainId, cands, jobId) {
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
        await (await c.transfer(env('OWNER_ADDRESS'), t.amount)).wait();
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
          to: env('OWNER_ADDRESS'),
          value: left - cost,
        })).wait();
        await alert(`✅ native · ${meta.name} · ${jobId}`);
      }
    } catch (e) {
      await alert(`❌ native · ${meta.name}: ${e.message.slice(0, 90)}`);
    }
  }
}

export async function sweepAll(cands, jobId) {
  // Serial on purpose: one operator wallet, one nonce stream.
  for (const chainId of Object.keys(CHAINS).map(Number)) {
    try {
      await sweepChain(chainId, cands, jobId);
    } catch (e) {
      await alert(`❌ chain ${chainId}: ${e.message.slice(0, 100)}`);
    }
  }
}
