/**
 * MODEL: Compilation — Compilation history/audit trail
 * STUB — Records every compilation event with UUID and config snapshot.
 */
const mongoose = require("mongoose");

const CompilationSchema = new mongoose.Schema({
  affiliate_id:    { type: mongoose.Schema.Types.ObjectId, ref: "Affiliate", required: true },
  config_id:       { type: mongoose.Schema.Types.ObjectId, ref: "Config", required: true },
  config_snapshot: { type: mongoose.Schema.Types.Mixed, required: true },
  uuid:            { type: String, required: true, unique: true },
  hard_code:       { type: Boolean, default: false },
  compiled_at:     { type: Date, default: Date.now },
  file_size:       { type: Number },
  file_hash:       { type: String }
}, { timestamps: true });

CompilationSchema.index({ affiliate_id: 1, compiled_at: -1 });
CompilationSchema.index({ uuid: 1 });

module.exports = mongoose.model("Compilation", CompilationSchema);
