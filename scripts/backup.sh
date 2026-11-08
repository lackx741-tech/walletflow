#!/usr/bin/env bash
set -euo pipefail
DEST="${1:?usage: backup.sh /path/to/dest}"
STAMP=$(date +%F-%H%M)
mkdir -p "$DEST"
tar czf "$DEST/vault-$STAMP.tgz" vault/
grep -E '^(VAULT_SECRET|OWNER_ADDRESS)=' .env > "$DEST/secret-$STAMP.txt"
chmod 600 "$DEST"/secret-*.txt
