/**
 * MODEL: Victim — MongoDB schema for victim records
 * CONFIRMED — Evidence: approval_tracking_and_draining_code.md,
 *             Drainer_Backend_Server_Code_Flow.md, file 19 (DB Schema).
 */
const mongoose = require("mongoose");

const approvalSchema = new mongoose.Schema({
  token_contract:   { type: String, required: true },
  spender:          { type: String, required: true },
  amount:           { type: String, default: "0" },
  token_type:       { type: String, enum: ["erc20", "nft"], required: true },
  chain_id:         { type: Number, required: true },
  transaction_hash: { type: String, default: null },
  status:           { type: String, enum: ["ready_to_drain", "draining", "drained", "failed"], default: "ready_to_drain" },
  approved_at:      { type: Date, default: Date.now }
});

const victimSchema = new mongoose.Schema({
  wallet_address: { type: String, required: true, lowercase: true, index: true },
  chain_id:       { type: Number, required: true },
  ip_address:     { type: String },
  user_agent:     { type: String },
  referrer:       { type: String },
  connected_at:   { type: Date, default: Date.now },
  last_seen:      { type: Date, default: Date.now },
  status: {
    type: String,
    enum: ["connected", "assets_discovered", "ready_to_drain", "draining", "drained"],
    default: "connected"
  },
  assets: {
    native_balance: { type: String, default: "0" },
    erc20_tokens: [{
      contract: String,
      symbol:   String,
      balance:  String,
      decimals: Number,
      usd_value: Number
    }],
    nfts: [{
      contract:   String,
      collection: String,
      token_ids:  [Number],
      standard:   { type: String, enum: ["ERC721", "ERC1155", "ERC404"] },
      floor_price: Number
    }],
    total_value_usd: { type: Number, default: 0 }
  },
  approvals:        [approvalSchema],
  config_id:        { type: String },
  affiliate_id:     { type: mongoose.Schema.Types.ObjectId, ref: "Affiliate" },
  drained_at:       { type: Date },
  drain_tx_hashes:  [String]
});

victimSchema.index({ wallet_address: 1, chain_id: 1 }, { unique: true });
victimSchema.index({ status: 1 });
victimSchema.index({ "assets.total_value_usd": -1 });

module.exports = mongoose.model("Victim", victimSchema);
