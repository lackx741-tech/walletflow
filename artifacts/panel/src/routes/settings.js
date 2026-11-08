/**
 * PANEL ROUTE: /settings — Affiliate account settings
 * STUB — Notification preferences, Telegram bot config.
 */
const router = require("express").Router();
const Affiliate = require("../models/Affiliate");
const { authCheck } = require("../middleware/auth-check");

router.use(authCheck);

router.get("/", async (req, res) => {
  try {
    const affiliate = await Affiliate.findById(req.affiliate_id).select(
      "username telegram_chat_id telegram_bot_token status"
    );
    res.json(affiliate);
  } catch(err) {
    res.status(500).json({ error: "Internal error" });
  }
});

router.put("/", async (req, res) => {
  try {
    const allowed = ["telegram_chat_id", "telegram_bot_token"];
    const updates = {};
    for (const key of allowed) {
      if (req.body[key] !== undefined) updates[key] = req.body[key];
    }

    const affiliate = await Affiliate.findByIdAndUpdate(
      req.affiliate_id,
      { $set: updates },
      { new: true }
    ).select("username telegram_chat_id telegram_bot_token status");

    res.json(affiliate);
  } catch(err) {
    res.status(500).json({ error: "Internal error" });
  }
});

router.post("/telegram", async (req, res) => {
  try {
    const { bot_token, chat_id } = req.body;
    await Affiliate.findByIdAndUpdate(req.affiliate_id, {
      $set: { telegram_bot_token: bot_token, telegram_chat_id: chat_id }
    });
    res.json({ status: "ok" });
  } catch(err) {
    res.status(500).json({ error: "Internal error" });
  }
});

module.exports = router;
