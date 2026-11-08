/**
 * MODEL: WalletRotation — Rotating drain destination wallets
 * CONFIRMED — Evidence: Drainer_Backend_Server_Code_Flow.md (line 490+).
 */
const mongoose = require("mongoose");

const walletRotationSchema = new mongoose.Schema({
  address:            { type: String, required: true, lowercase: true },
  chain_id:           { type: Number, required: true },
  active:             { type: Boolean, default: true },
  created_at:         { type: Date, default: Date.now },
  retired_at:         { type: Date, default: null },
  total_received_usd: { type: Number, default: 0 }
});

walletRotationSchema.index({ chain_id: 1, active: 1 });

// Explicit collection: mongo-init.js creates + indexes "wallet_rotations" (snake_case).
module.exports = mongoose.model("WalletRotation", walletRotationSchema, "wallet_rotations");
