/**
 * PANEL ROUTE: /configs — Config CRUD
 * STUB — Create, edit, delete, list drainer configurations.
 * Evidence: GitBook config creation docs (file 03), config editor screenshots.
 */
const router = require("express").Router();
const Config = require("../models/Config");
const { authCheck } = require("../middleware/auth-check");

router.use(authCheck);

router.get("/", async (req, res) => {
  const configs = await Config.find({ affiliate_id: req.affiliate_id }).sort({ updatedAt: -1 });
  res.json(configs);
});

router.get("/:id", async (req, res) => {
  const config = await Config.findOne({ _id: req.params.id, affiliate_id: req.affiliate_id });
  if (!config) return res.status(404).json({ error: "Not found" });
  res.json(config);
});

router.post("/", async (req, res) => {
  try {
    const config = await Config.create({
      ...req.body,
      affiliate_id: req.affiliate_id
    });
    res.status(201).json(config);
  } catch(err) {
    res.status(400).json({ error: err.message });
  }
});

router.put("/:id", async (req, res) => {
  const config = await Config.findOneAndUpdate(
    { _id: req.params.id, affiliate_id: req.affiliate_id },
    { $set: req.body },
    { new: true }
  );
  if (!config) return res.status(404).json({ error: "Not found" });
  res.json(config);
});

router.delete("/:id", async (req, res) => {
  const result = await Config.deleteOne({ _id: req.params.id, affiliate_id: req.affiliate_id });
  if (result.deletedCount === 0) return res.status(404).json({ error: "Not found" });
  res.json({ status: "deleted" });
});

module.exports = router;
