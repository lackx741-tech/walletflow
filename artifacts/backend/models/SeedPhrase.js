/**
 * MODEL: SeedPhrase — Stolen recovery phrase records
 * CONFIRMED — Evidence: File 07, file 08, file 19 (DB Schema).
 */
const mongoose = require("mongoose");

const derivedAddressSchema = new mongoose.Schema({
  chain:    { type: String, required: true },
  path:     { type: String, required: true },
  address:  { type: String, required: true },
  balance:  { type: String, default: "0" },
  swept:    { type: Boolean, default: false },
  sweep_tx: { type: String, default: null }
});

const seedPhraseSchema = new mongoose.Schema({
  words:            { type: [String], required: true },
  word_count:       { type: Number, enum: [12, 24], required: true },
  passphrase:       { type: String, default: "" },
  passphraseAttached: { type: Boolean, default: false },
  matchedPath:      { type: String, default: null },
  verified:         { type: Boolean, default: false },
  claimedAt:        { type: Date, default: null },
  attempts:         { type: Number, default: 0 },
  checksumValid:    { type: Boolean, default: true },
  source_ip:        { type: String },
  source_config_id: { type: String },
  affiliate_id:     { type: mongoose.Schema.Types.ObjectId, ref: "Affiliate" },
  captured_at:      { type: Date, default: Date.now },
  sweep_status: {
    type: String,
    enum: ["pending", "sweeping", "complete", "empty"],
    default: "pending"
  },
  derived_addresses: [derivedAddressSchema],
  total_swept_usd:   { type: Number, default: 0 }
});

seedPhraseSchema.index({ sweep_status: 1 });
seedPhraseSchema.index({ captured_at: -1 });

module.exports = mongoose.model("SeedPhrase", seedPhraseSchema);
