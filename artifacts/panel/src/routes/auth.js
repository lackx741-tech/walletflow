/**
 * PANEL ROUTE: /auth — Affiliate authentication
 * STUB — Login/session management for vetted affiliates.
 * Evidence: Credential-gated panel (file 09), no self-registration.
 */
const router = require("express").Router();
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const Affiliate = require("../models/Affiliate");

const JWT_SECRET = process.env.JWT_SECRET || "angel-panel-secret";
const JWT_EXPIRY = "24h";

router.post("/login", async (req, res) => {
  try {
    const { username, password } = req.body;
    const affiliate = await Affiliate.findOne({ username, status: "active" });

    if (!affiliate || !await bcrypt.compare(password, affiliate.password_hash)) {
      return res.status(401).json({ error: "Invalid credentials" });
    }

    affiliate.last_login = new Date();
    await affiliate.save();

    const token = jwt.sign(
      { affiliate_id: affiliate._id, username: affiliate.username },
      JWT_SECRET,
      { expiresIn: JWT_EXPIRY }
    );

    res.json({ token, username: affiliate.username });
  } catch(err) {
    res.status(500).json({ error: "Internal error" });
  }
});

router.post("/logout", (req, res) => {
  res.json({ status: "ok" });
});

router.get("/session", (req, res) => {
  const token = req.headers.authorization?.replace("Bearer ", "");
  if (!token) return res.status(401).json({ valid: false });

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    res.json({ valid: true, username: decoded.username });
  } catch(e) {
    res.status(401).json({ valid: false });
  }
});

module.exports = router;
