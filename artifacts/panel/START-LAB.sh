#!/usr/bin/env bash
# Angel / Inferno panel — local lab start (investigation only)
set -euo pipefail
PANEL_DIR="$(cd "$(dirname "$0")" && pwd)"
ART_DIR="$(cd "$PANEL_DIR/.." && pwd)"
DBPATH="${ANGEL_MONGO_DBPATH:-/tmp/angel-mongo-data}"
PORT="${PANEL_PORT:-3001}"

echo "[lab] panel dir: $PANEL_DIR"

# Mongo
if ! nc -z 127.0.0.1 27017 2>/dev/null; then
  mkdir -p "$DBPATH"
  echo "[lab] starting mongod on 27017..."
  mongod --dbpath "$DBPATH" --port 27017 --bind_ip 127.0.0.1 --logpath /tmp/angel-mongo.log &
  sleep 2
fi
nc -z 127.0.0.1 27017 || { echo "[lab] mongo failed"; exit 1; }

# deps
if [[ ! -d "$PANEL_DIR/node_modules/express" ]]; then
  (cd "$PANEL_DIR" && npm install --omit=dev)
fi
if [[ ! -d "$ART_DIR/node_modules/javascript-obfuscator" ]]; then
  (cd "$ART_DIR" && npm install --omit=dev)
fi

# env
cat > "$PANEL_DIR/.env" <<EOF
MONGODB_URI=mongodb://127.0.0.1:27017/angelferno
JWT_SECRET=angel-lab-jwt-secret
ALLOWED_ORIGINS=*
PANEL_PORT=$PORT
PANEL_DOMAIN=localhost
EOF

# seed operator if missing
(cd "$PANEL_DIR" && node <<'JS'
require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const Affiliate = require('./src/models/Affiliate');
(async () => {
  await mongoose.connect(process.env.MONGODB_URI);
  const u = 'operator';
  let a = await Affiliate.findOne({ username: u });
  if (!a) {
    a = await Affiliate.create({
      username: u,
      password_hash: await bcrypt.hash('inferno2024', 12),
      status: 'active',
      total_drained_usd: 0,
    });
    console.log('[lab] seeded operator / inferno2024');
  } else {
    console.log('[lab] operator exists');
  }
  await mongoose.disconnect();
})().catch((e) => { console.error(e); process.exit(1); });
JS
)

# free port
if lsof -tiTCP:"$PORT" -sTCP:LISTEN >/dev/null 2>&1; then
  kill $(lsof -tiTCP:"$PORT" -sTCP:LISTEN) 2>/dev/null || true
  sleep 1
fi

export NODE_PATH="$ART_DIR/node_modules:$PANEL_DIR/node_modules"
cd "$PANEL_DIR"
echo "[lab] http://127.0.0.1:$PORT"
echo "[lab] login: operator / inferno2024"
exec node src/app.js
