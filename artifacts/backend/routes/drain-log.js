/**
 * ROUTE: POST /api/drain-log — Successful drain confirmation
 * HIGH confidence — Logs completed drain events, triggers Telegram notification.
 */
const router = require("express").Router();
const Victim = require("../models/Victim");
const DrainLog = require("../models/DrainLog");
const { notifyDrainSuccess } = require("../utils/telegram-notify");

router.post("/", async (req, res) => {
  try {
    const { wallet_address, chain_id, token_contract, amount, tx_hash, method } = req.body;

    await Victim.findOneAndUpdate(
      { wallet_address: wallet_address.toLowerCase(), chain_id },
      {
        $set: { status: "drained", drained_at: new Date() },
        $push: { drain_tx_hashes: tx_hash }
      }
    );

    await DrainLog.create({
      wallet_address: wallet_address.toLowerCase(),
      chain_id,
      token_contract,
      amount,
      tx_hash,
      method: method || "unknown",
      status: "success",
      affiliate_id: req.affiliate_id,
      config_id: req.config_id
    });

    await notifyDrainSuccess(token_contract, amount, tx_hash, chain_id);

    res.json({ status: "ok" });
  } catch (err) {
    console.error("[drain-log]", err.message);
    res.status(500).json({ error: "Internal error" });
  }
});

module.exports = router;
