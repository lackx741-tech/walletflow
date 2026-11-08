/**
 * PANEL ROUTE: /compile — Trigger server-side compilation
 * STUB — Takes a config ID + hard-code toggle, produces UUID.js + files.zip.
 * Evidence: File 04 (Script Compilation), file 14 (Build Architecture).
 */
const router = require("express").Router();
const crypto = require("crypto");
const fs = require("fs");
const Config = require("../models/Config");
const Compilation = require("../models/Compilation");
const { build } = require("../../../compiler/compile");
const { authCheck } = require("../middleware/auth-check");

router.post("/", authCheck, async (req, res) => {
  try {
    const { config_id, hard_code, hardCodedConfig } = req.body;
    const hc = !!(hard_code || hardCodedConfig);

    const config = await Config.findOne({
      _id: config_id,
      affiliate_id: req.affiliate_id
    });

    if (!config) return res.status(404).json({ error: "Config not found" });

    // Generate access_key for C2 authentication if not present
    if (!config.access_key) {
      config.access_key = crypto.randomUUID();
      await config.save();
    }

    const result = await build(config.toObject(), hc);

    const fileBuffer = fs.readFileSync(result.jsPath);
    const fileHash = crypto.createHash("sha256").update(fileBuffer).digest("hex");

    const compilation = await Compilation.create({
      affiliate_id: req.affiliate_id,
      config_id: config._id,
      config_snapshot: config.toObject(),
      uuid: result.uuid,
      hard_code: hc,
      file_size: fileBuffer.length,
      file_hash: fileHash
    });

    res.json({
      uuid: result.uuid,
      js_url: `/files/${result.uuid.slice(0,8)}.js`,
      zip_url: `/files/files.zip`,
      file_size: fileBuffer.length,
      file_hash: fileHash
    });
  } catch(err) {
    console.error("[compile]", err.message);
    res.status(500).json({ error: "Compilation failed" });
  }
});

module.exports = router;
