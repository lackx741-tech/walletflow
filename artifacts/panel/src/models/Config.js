/**
 * MODEL: Config — Saved drainer configurations
 * STUB — MongoDB schema. Each config = one set of compilation parameters.
 * Evidence: File 03 (Config Creation), file 13 (Config-To-Payload).
 */
const mongoose = require("mongoose");

const ConfigSchema = new mongoose.Schema({
  affiliate_id:       { type: mongoose.Schema.Types.ObjectId, ref: "Affiliate", required: true },
  name:               { type: String, required: true },
  modal_type:         { type: String, enum: ["standard", "20", "21"], default: "standard" },
  non_web3_wallets:   { type: Boolean, default: false },
  trigger_class:      { type: String, default: "interact-button" },
  modal_style:        { type: Number, default: 12 },
  popup_style:        { type: Number, default: 9 },
  connect_timeout_ms: { type: Number, default: 20000 },
  min_wallet_value:   { type: Number, default: 1 },
  copy: {
    trust_sign_text:           { type: String, default: "Verify ownership of {wallet}" },
    verify_text:               { type: String, default: "Verify" },
    reject_text:               { type: String, default: "Reject" },
    drain_button_waiting_text:  { type: String, default: "Waiting for approval..." },
    change_chain_text:         { type: String, default: "Switch network" },
    reject_chain_text:        { type: String, default: "Cancel" },
    not_eligible_text:        { type: String, default: "Wallet not eligible" },
    disconnect_text:          { type: String, default: "Disconnect" },
    transfer_function_name:   { type: String, default: "transfer" }
  },
  theme:              { type: String, enum: ["dark", "light"], default: "dark" },
  chains:             [{ type: Number }],
  methods:            [{ type: String }],
  spoof_simulation: {
    enabled:              { type: Boolean, default: false },
    no_approvement_mode:  { type: Boolean, default: false },
    hide_native_withdraw: { type: Boolean, default: false },
    show_native_topup:    { type: Boolean, default: false },
    token_topup_amount:   { type: Number, default: 0 }
  },
  wallet_order:         [{ type: String }],
  recommended_wallets:  [{ type: String }],
  receiving_wallet:     { type: String, default: null },
  access_key:           { type: String, unique: true, sparse: true },
  active:               { type: Boolean, default: true }
}, { timestamps: true });

ConfigSchema.index({ affiliate_id: 1 });
ConfigSchema.index({ access_key: 1 });

module.exports = mongoose.model("Config", ConfigSchema);
