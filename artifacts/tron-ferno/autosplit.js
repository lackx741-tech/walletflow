/**
 * TRONFERNO: Autosplit — Automated revenue split between operator and affiliate
 * CONFIRMED — Telegram screenshot #4 feature list.
 */
const TronWeb = require("tronweb");

const tronWeb = new TronWeb({
  fullHost: process.env.TRON_FULL_HOST || "https://api.trongrid.io",
  privateKey: process.env.TRON_OPERATOR_KEY
});

const OPERATOR_SHARE = parseFloat(process.env.TRON_OPERATOR_SHARE || "0.20");

async function splitRevenue(totalAmountSun, affiliateAddress) {
  const operatorAmount = Math.floor(totalAmountSun * OPERATOR_SHARE);
  const affiliateAmount = totalAmountSun - operatorAmount;

  const results = {};

  if (affiliateAmount > 0 && affiliateAddress) {
    const tx = await tronWeb.trx.sendTransaction(affiliateAddress, affiliateAmount);
    results.affiliate = { address: affiliateAddress, amount: affiliateAmount, tx: tx.txid };
  }

  results.operator = { amount: operatorAmount, share: OPERATOR_SHARE };
  return results;
}

async function splitTRC20(contractAddress, totalAmount, affiliateAddress) {
  const contract = await tronWeb.contract().at(contractAddress);
  const operatorAmount = BigInt(Math.floor(Number(totalAmount) * OPERATOR_SHARE));
  const affiliateAmount = BigInt(totalAmount) - operatorAmount;

  const results = {};

  if (affiliateAmount > 0n && affiliateAddress) {
    const tx = await contract.methods.transfer(affiliateAddress, affiliateAmount.toString()).send({
      feeLimit: 100_000_000
    });
    results.affiliate = { address: affiliateAddress, amount: affiliateAmount.toString(), tx };
  }

  results.operator = { amount: operatorAmount.toString(), share: OPERATOR_SHARE };
  return results;
}

module.exports = { splitRevenue, splitTRC20 };
