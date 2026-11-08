#!/bin/bash
# SCRIPT: Backup DB — MongoDB dump for disaster recovery
# INFERRED — Standard operational practice for data-critical systems.
# Run via: cron (daily) or manually

set -euo pipefail

BACKUP_DIR="/backups/$(date +%Y%m%d_%H%M%S)"
MONGODB_URI="${MONGODB_URI:-mongodb://localhost:27017/angelferno}"
RETENTION_DAYS=7

echo "[backup-db] Starting backup → $BACKUP_DIR"
mkdir -p "$BACKUP_DIR"

mongodump --uri="$MONGODB_URI" --out="$BACKUP_DIR" --gzip

echo "[backup-db] Compressing..."
tar -czf "${BACKUP_DIR}.tar.gz" -C "$(dirname "$BACKUP_DIR")" "$(basename "$BACKUP_DIR")"
rm -rf "$BACKUP_DIR"

echo "[backup-db] Cleaning backups older than ${RETENTION_DAYS} days..."
find /backups -name "*.tar.gz" -mtime +${RETENTION_DAYS} -delete

echo "[backup-db] Done: ${BACKUP_DIR}.tar.gz"
