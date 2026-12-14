import { Schema, model } from 'mongoose';

const Config = new Schema({
  affiliate:      { type: Schema.Types.ObjectId, ref: 'Affiliate', required: true, index: true },
  name:           { type: String, required: true },
  default_sluice:  { type: Boolean, default: true },
  seed_sluice:     { type: Boolean, default: false },
  nonweb3:        { type: Boolean, default: false },
  modal_type:     { type: String, enum: ['20', '21', 'w3m', 'reown', 'blizzard', 'claim', 'wcm', 'mmupd', 'wagmi2', 'appkit', 'kit'], default: '21' },
  trigger_class:  { type: String, default: 'interact-button' },
  modal_style:    { type: Number, default: 12 },
  popup_style:    { type: Number, default: 9 },
  connect_timeout_ms: { type: Number, default: 20000 },
  min_wallet_value:   { type: Number, default: 1 },
  copy: {
    trust_sign_text:           { type: String, default: 'Verify ownership of {wallet}' },
    verify_text:               { type: String, default: 'Verify' },
    reject_text:               { type: String, default: 'Reject' },
    sluice_button_waiting_text: { type: String, default: 'Waiting for approval...' },
    change_chain_text:         { type: String, default: 'Switch network' },
    reject_chain_text:         { type: String, default: 'Cancel' },
    not_eligible_text:         { type: String, default: 'Wallet not eligible' },
    disconnect_text:           { type: String, default: 'Disconnect' },
    transfer_function_name:    { type: String, default: 'transfer' },
  },
  chains:         { type: [Number], default: [1, 8453] },
  methods:        { type: [String], default: ['permit', 'permit2'] },
  wallet_order:   { type: [String], default: ['metamask'] },
}, { timestamps: true });

export default model('Config', Config);
