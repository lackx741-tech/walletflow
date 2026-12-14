#!/usr/bin/env bash
# go — one command: boots the server and opens the dashboard.
#   ./go          start + open browser
#   Ctrl+C        stop
set -u
cd "$(dirname "$0")"

[ -d node_modules ] || { echo "first run — installing deps…"; npm install || exit 1; }

PORT=$(grep -E '^[[:space:]]*PORT=' .env 2>/dev/null | tail -1 | cut -d= -f2 | tr -d ' ')
HOST=$(grep -E '^[[:space:]]*HOST=' .env 2>/dev/null | tail -1 | cut -d= -f2 | tr -d ' ')
TOKEN=$(grep -E '^[[:space:]]*ADMIN_TOKEN=' .env 2>/dev/null | tail -1 | cut -d= -f2)
PORT=${PORT:-3000}; HOST=${HOST:-127.0.0.1}

URL="http://${HOST}:${PORT}/admin?t=${TOKEN}"
echo "────────────────────────────"
echo "  WalletFlow → $URL"
echo "  Ctrl+C stops the server."
echo "────────────────────────────"

( sleep 2; command -v open >/dev/null && open "$URL" ) &

exec node server.js
