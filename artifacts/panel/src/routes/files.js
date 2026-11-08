/**
 * PANEL ROUTE: /files — Download compiled artifacts
 * STUB — Serves UUID.js payloads and files.zip archives.
 * Evidence: IOC "inferno-panel.net/files" (file 04).
 */
const router = require("express").Router();
const path = require("path");
const fs = require("fs");
const { authCheck } = require("../middleware/auth-check");

const OUTPUT_DIR = path.join(__dirname, "../../../compiler/output");

router.use(authCheck);

router.get("/:filename", (req, res) => {
  const filename = req.params.filename;

  if (!/^[a-f0-9\-]+\.js$/.test(filename) && filename !== "files.zip") {
    return res.status(400).json({ error: "Invalid filename" });
  }

  const filePath = path.join(OUTPUT_DIR, filename);
  if (!fs.existsSync(filePath)) {
    return res.status(404).json({ error: "File not found" });
  }

  const contentType = filename.endsWith(".zip")
    ? "application/zip"
    : "application/javascript";

  res.setHeader("Content-Type", contentType);
  res.setHeader("Content-Disposition", `attachment; filename="${filename}"`);
  fs.createReadStream(filePath).pipe(res);
});

module.exports = router;
