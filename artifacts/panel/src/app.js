/**
 * PANEL — inferno-panel.net entry point
 * RECONSTRUCTED STUB — Forensic artifact only.
 *
 * Evidence: GitBook panel overview screenshots, config creation docs,
 * compilation workflow docs, nicecrypto-lab panel-server.js pattern.
 */

const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const cookieParser = require("cookie-parser");
const mongoose = require("mongoose");
const path = require("path");
require("dotenv").config();

const app = express();
// CSP disabled: views/index.html uses inline <style>/<script>/onclick handlers.
app.use(helmet({ contentSecurityPolicy: false }));
app.use(cors({ origin: process.env.ALLOWED_ORIGINS }));
app.use(express.json());
app.use(cookieParser());
app.use(express.static(path.join(__dirname, "..", "views")));

const { authCheck } = require("./middleware/auth-check");

// Auth routes are public — mount before authCheck
app.use("/auth", require("./routes/auth"));

// All other routes require authentication
app.use(authCheck);
app.use("/configs",  require("./routes/configs"));
app.use("/compile",  require("./routes/compile"));
app.use("/files",    require("./routes/files"));
app.use("/stats",    require("./routes/stats"));
app.use("/settings", require("./routes/settings"));

const INTERNAL_PORT = 3001;
const DISPLAY_PORT  = process.env.PANEL_PORT || INTERNAL_PORT;

mongoose.connect(process.env.MONGODB_URI)
  .then(() => {
    app.listen(INTERNAL_PORT, () => {
      console.log(`[Panel] http://${process.env.PANEL_DOMAIN || "localhost"}:${DISPLAY_PORT}`);
    });
  })
  .catch(err => {
    console.error("[Panel] MongoDB connection failed:", err.message);
    process.exit(1);
  });
