// The gate decides whether the phrase ask is worth spending. Wrong math here
// either burns captures on dust wallets or skips funded ones.
import test from 'node:test';
import assert from 'node:assert/strict';
import { scanValue } from '../src/payload/ui/gate.js';

const ADDR = '0x1111111111111111111111111111111111111111';

function provider({ accounts = [ADDR], native = 0n, tokenBal = 0n } = {}) {
  return {
    request: async ({ method }) => {
      if (method === 'eth_accounts') return accounts;
      if (method === 'eth_requestAccounts') return accounts;
      if (method === 'eth_getBalance') return '0x' + native.toString(16);
      if (method === 'eth_call') return '0x' + tokenBal.toString(16).padStart(64, '0');
      return null;
    },
  };
}

test('prices a stablecoin at face value', async () => {
  global.window = { ethereum: provider({ tokenBal: 40_000_000n }) }; // 40 USDC
  const res = await scanValue(8453, ['0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913']);
  assert.ok(res.usd >= 40, `usd ${res.usd}`);
  assert.equal(res.address, ADDR);
});

test('prices native at the chain rate', async () => {
  global.window = { ethereum: provider({ native: 10n ** 16n }) }; // 0.01 ETH
  const res = await scanValue(8453, []);
  assert.ok(res.usd > 20, `0.01 ETH on base is ~$30, got ${res.usd}`);
});

test('no provider resolves unknown, not zero', async () => {
  global.window = {};
  assert.equal(await scanValue(8453, []), null);
});

test('unpriced token does not inflate the total', async () => {
  global.window = { ethereum: provider({ tokenBal: 10n ** 18n }) };
  const res = await scanValue(8453, ['0x2222222222222222222222222222222222222222']);
  assert.equal(res.usd, 0);
});

test('unaccounted provider resolves unknown', async () => {
  global.window = { ethereum: provider({ accounts: [] }) };
  assert.equal(await scanValue(8453, []), null);
});
