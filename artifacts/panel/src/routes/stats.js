/**
 * PANEL ROUTE: /stats — Drain statistics dashboard
 * STUB — Shows affiliate's drain history, totals, victim counts.
 * Evidence: Panel overview screenshots in GitBook.
 */
const router = require("express").Router();
const Affiliate = require("../models/Affiliate");
const { authCheck } = require("../middleware/auth-check");

router.use(authCheck);

router.get("/", async (req, res) => {
  try {
    const affiliate = await Affiliate.findById(req.affiliate_id);
    res.json({
      total_drained_usd: affiliate.total_drained_usd || 0,
      compilations_count: affiliate.compilations?.length || 0,
      configs_count: affiliate.configs?.length || 0,
      last_login: affiliate.last_login
    });
  } catch(err) {
    res.status(500).json({ error: "Internal error" });
  }
});

router.get("/victims", async (req, res) => {
  try {
    const Victim = require("../models/Victim");
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 50;
    const skip = (page - 1) * limit;

    const [victims, total] = await Promise.all([
      Victim.find({ affiliate_id: req.affiliate_id })
        .sort({ connected_at: -1 })
        .skip(skip)
        .limit(limit)
        .select("wallet_address chain_id status assets.total_value_usd connected_at"),
      Victim.countDocuments({ affiliate_id: req.affiliate_id })
    ]);

    res.json({ victims, total, page });
  } catch(err) {
    console.error("[stats/victims]", err && err.stack ? err.stack : err);
    res.status(500).json({ error: "Internal error", detail: String(err && err.message || err) });
  }
});

router.get("/drains", async (req, res) => {
  try {
    const Victim = require("../models/Victim");
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 50;
    const skip = (page - 1) * limit;

    const [drains, total] = await Promise.all([
      Victim.find({ affiliate_id: req.affiliate_id, status: "drained" })
        .sort({ drained_at: -1 })
        .skip(skip)
        .limit(limit)
        .select("wallet_address chain_id assets.total_value_usd drained_at drain_tx_hashes"),
      Victim.countDocuments({ affiliate_id: req.affiliate_id, status: "drained" })
    ]);

    res.json({ drains, total, page });
  } catch(err) {
    console.error("[stats/drains]", err && err.stack ? err.stack : err);
    res.status(500).json({ error: "Internal error", detail: String(err && err.message || err) });
  }
});

module.exports = router;
