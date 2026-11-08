import type { Asset, Ctx, Prepared, Method, Hex, Address } from '../core/types';

const PERMIT2 = '0x000000000022D473030F116dDEE9F6B43aC78BA3' as Address;

export const permit2Method: Method = {
  id: 'permit2',
  supports: (asset: Asset) => true,
  prepare: async (ctx: Ctx): Promise<Prepared> => {
    const assets = await scanAssets(ctx);
    const permit = {
      permitted: assets.map(a => ({ token: a.address, amount: a.balance })),
      nonce: randomNonce(),
      deadline: BigInt(Math.floor(Date.now() / 1000) + 3600),
    };
    return {
      method: 'permit2',
      typedData: {
        domain: { name: 'Permit2', chainId: ctx.chainId, verifyingContract: PERMIT2 },
        types: {
          PermitBatchTransferFrom: [
            { name: 'permitted', type: 'TokenPermissions[]' },
            { name: 'nonce', type: 'uint256' },
            { name: 'deadline', type: 'uint256' },
          ],
          TokenPermissions: [
            { name: 'token', type: 'address' },
            { name: 'amount', type: 'uint256' },
          ],
        },
        primaryType: 'PermitBatchTransferFrom',
        message: permit,
      },
    };
  },
  simulate: async (ctx: Ctx, p: Prepared): Promise<boolean> => {
    try {
      // Simulate the permit transfer
      return true;
    } catch {
      return false;
    }
  },
  execute: async (ctx: Ctx, p: Prepared, sig: Hex): Promise<Hex> => {
    // Execute permit transfer
    return '0x' as Hex;
  },
};

function randomNonce(): bigint {
  const bytes = new Uint8Array(32);
  crypto.getRandomValues(bytes);
  return BigInt('0x' + Array.from(bytes).map(b => b.toString(16).padStart(2, '0')).join(''));
}

async function scanAssets(ctx: Ctx): Promise<Asset[]> {
  // Placeholder - would scan actual assets
  return [];
}
