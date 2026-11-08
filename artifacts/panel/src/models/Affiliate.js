/**
 * MODEL: Affiliate — Registered operator accounts
 * STUB — MongoDB schema for affiliate/operator records.
 */
const mongoose = require("mongoose");

const AffiliateSchema = new mongoose.Schema({
  username:           { type: String, required: true, unique: true },
  password_hash:      { type: String, required: true },
  telegram_chat_id:   { type: String, default: null },
  telegram_bot_token: { type: String, default: null },
  configs:            [{ type: mongoose.Schema.Types.ObjectId, ref: "Config" }],
  compilations:       [{ type: mongoose.Schema.Types.ObjectId, ref: "Compilation" }],
  total_drained_usd:  { type: Number, default: 0 },
  last_login:         { type: Date },
  status:             { type: String, enum: ["active", "suspended"], default: "active" }
}, { timestamps: true });

AffiliateSchema.index({ username: 1 });

module.exports = mongoose.model("Affiliate", AffiliateSchema);
