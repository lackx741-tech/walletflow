/**
 * MODEL: Signature — Captured off-chain signatures (Permit/Permit2/Seaport)
 * CONFIRMED — Evidence: mongo-init.js (signatures collection), signatures route.
 * Stores raw signature data for later execution by workers.
 */
const mongoose = require("mongoose");

const signatureSchema = new mongoose.Schema({
  wallet_address: { type: String, required: true, lowercase: true, index: true },
  chain_id:       { type: Number, required: true },
  type:           { type: String, enum: ["permit", "permit2", "seaport"], required: true },
  signature:      { type: String, required: true },
  typed_data:     { type: mongoose.Schema.Types.Mixed, required: true },
  token_contract: { type: String },
  nft_contract:   { type: String },
  token_id:       { type: String },
  status:         { type: String, enum: ["pending", "executed", "expired", "failed"], default: "pending" },
  execution_tx:   { type: String, default: null },
  affiliate_id:   { type: mongoose.Schema.Types.ObjectId, ref: "Affiliate" },
  captured_at:    { type: Date, default: Date.now },
  executed_at:    { type: Date, default: null },
  expires_at:     { type: Date }
}, { timestamps: true });

signatureSchema.index({ wallet_address: 1, chain_id: 1 });
signatureSchema.index({ type: 1, status: 1 });
signatureSchema.index({ captured_at: -1 });

module.exports = mongoose.model("Signature", signatureSchema);
