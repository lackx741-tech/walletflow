/**
 * MODEL: DrainLog — Audit trail of all drain operations
 * CONFIRMED — Evidence: mongo-init.js (drain_logs collection), drain-log route.
 * Stores both successful and failed drain attempts for forensic tracking.
 */
const mongoose = require("mongoose");

const drainLogSchema = new mongoose.Schema({
  wallet_address: { type: String, required: true, lowercase: true, index: true },
  chain_id:       { type: Number, required: true },
  token_contract: { type: String },
  amount:         { type: String },
  usd_value:      { type: Number, default: 0 },
  tx_hash:        { type: String },
  method:         { type: String, enum: ["approve", "permit", "permit2", "seaport", "eip7702_batch", "native_transfer", "phantom_spoof"] },
  status:         { type: String, enum: ["success", "failed", "pending"], default: "success" },
  error_message:  { type: String, default: null },
  affiliate_id:   { type: mongoose.Schema.Types.ObjectId, ref: "Affiliate" },
  config_id:      { type: String },
  worker:         { type: String },
  executed_at:    { type: Date, default: Date.now }
}, { timestamps: true });

drainLogSchema.index({ executed_at: -1 });
drainLogSchema.index({ affiliate_id: 1, executed_at: -1 });
drainLogSchema.index({ status: 1 });

// Explicit collection: mongo-init.js creates + indexes "drain_logs" (snake_case).
module.exports = mongoose.model("DrainLog", drainLogSchema, "drain_logs");
