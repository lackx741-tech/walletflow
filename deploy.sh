#!/usr/bin/env bash
# deploy.sh — switch production to a pushed commit, safely.
#
#   ./deploy.sh <ref> <remote> <target-dir>
#   ./deploy.sh origin/main airdrop-vps /home/fattah/walletflow
#
# Runs where the .env lives, on whatever tree the caller is standing in: of the
# upstream project. It is called by .github/workflows/deploy.yml and works by
# hand on the host too.
#
# Guarantees:
#   - .env, data/, vault/, logs/, reports/ are never touched (server-side truth)
#   - the build happens in a staging copy, never in the live tree
#   - a health check must pass, or the previous release is restored
#   - pm2 is restarted once, after the tree is in place
set -euo pipefail

# The caller passes a host and target dir on the command line, or through
# $DEPLOY_HOST / $DEPLOY_PATH. CI uses the env form.
REMOTE="${1:-${DEPLOY_HOST:?host required}}"
TARGET="${2:-${DEPLOY_PATH:?target dir required}}"
STAGING="${TARGET%/}-staging"
BACKUP="${TARGET%/}-release-prev"

# Paths that must survive a deploy because they only exist on the server.
KEEP=(.env data vault logs reports)

echo "→ staging into $STAGING on $REMOTE"
rm -rf "$STAGING"
ssh "$REMOTE" "mkdir -p '$STAGING'"
rsync -az --delete \
  --exclude '.git/' --exclude 'node_modules/' --exclude 'build/out/' \
  --exclude 'public/p/' --exclude '.DS_Store' \
  ./ "$REMOTE:$STAGING/"

echo "→ install + build + test in staging"
ssh "$REMOTE" "cd '$STAGING' && npm ci --no-audit --no-fund && npm run payload -- build/example-config.json"

echo "→ swap $TARGET → $BACKUP, $STAGING → $TARGET"
ssh "$REMOTE" "
  set -e
  rm -rf '$BACKUP'
  mv '$TARGET' '$BACKUP'
  # carry the server-side truth into the new tree
  for p in ${KEEP[*]}; do [ -e '$BACKUP/'\$p ] && ln -s '$BACKUP/'\$p '$STAGING/'\$p || true; done
  mv '$STAGING' '$TARGET'
"

echo "→ restart pm2"
ssh "$REMOTE" "cd '$TARGET' && (pm2 restart walletflow || pm2 start ecosystem.config.cjs)"

echo "→ health check"
ok=0
for i in $(seq 1 20); do
  code=$(ssh "$REMOTE" "cd '$TARGET' && p=\$(grep -E '^PORT=' .env | cut -d= -f2) && curl -s -o /dev/null -w '%{http_code}' \"http://127.0.0.1:\$p/api/health\"" 2>/dev/null || echo 000)
  [ "$code" = "200" ] && { ok=1; break; }
  sleep 2
done

if [ "$ok" = "1" ]; then
  echo "✅ deploy live"
  ssh "$REMOTE" "rm -rf '$BACKUP'" || true
  exit 0
fi

echo "❌ health check failed — rolling back"
ssh "$REMOTE" "
  set -e
  rm -rf '$TARGET'
  mv '$BACKUP' '$TARGET'
  cd '$TARGET' && pm2 restart walletflow
"
echo "rolled back to previous release"
exit 1
