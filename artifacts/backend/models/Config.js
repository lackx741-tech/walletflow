const mongoose = require("mongoose");
const configSchema = new mongoose.Schema({
  access_key: { type: String },
  active: { type: Boolean, default: true },
  affiliate_id: { type: mongoose.Schema.Types.ObjectId, ref: "Affiliate" }
});
module.exports = mongoose.model("Config", configSchema);
