// Token list returned by /api/client-version, normalized for both display and
// the signer. The server's EIP-1193 wrapper returns the request *result* (the
// RPC result already unwraps it) — so a list arrives as a bare array, not the
// `{ result }` of a raw RPC envelope. Config may also hand us `{ address,
// symbol, decimals }` or bare address strings, so all three shapes are folded.

const asAddr = v => (typeof v === 'string' ? v : v?.address);

export function asTokens(list) {
  if (!Array.isArray(list)) return [];
  const out = [];
  for (const raw of list) {
    const address = asAddr(raw);
    if (!/^0x[0-9a-fA-F]{40}$/.test(String(address || ''))) continue;
    out.push({
      address,
      symbol: String(raw?.symbol || ''),
      decimals: Number(raw?.decimals ?? 18),
    });
  }
  return out;
}
