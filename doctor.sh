#!/usr/bin/env bash
# doctor.sh — walletflow preflight check.
# Read-only: inspects env, deps, generated assets, ports, and RPC reachability.
# Does NOT execute repo code (quarantine rule) — RPC probes are plain curl.
#
# Usage:
#   ./doctor.sh            full check (env + deps + ports + RPC probes)
#   ./doctor.sh --no-rpc   skip network probes (offline quick check)
#   ./doctor.sh --help

set -u
cd "$(dirname "$0")"

RPC=1
for arg in "$@"; do
  case "$arg" in
    --no-rpc|--quick) RPC=0 ;;
    --help|-h)
      sed -n '2,10p' "$0" | sed 's/^# \{0,1\}//'
      exit 0 ;;
    *) echo "unknown flag: $arg (try --help)"; exit 2 ;;
  esac
done

# ── output helpers ──────────────────────────────────────────────────────────
if [ -t 1 ]; then
  G=$'\033[32m'; Y=$'\033[33m'; R=$'\033[31m'; C=$'\033[36m'; D=$'\033[2m'; B=$'\033[1m'; X=$'\033[0m'
else
  G=''; Y=''; R=''; C=''; D=''; B=''; X=''
fi
PASS=0; WARN=0; FAIL=0
ok()   { PASS=$((PASS+1)); printf '  %s✓%s %s\n' "$G" "$X" "$1"; }
warn() { WARN=$((WARN+1)); printf '  %s!%s %s\n' "$Y" "$X" "$1"; }
bad()  { FAIL=$((FAIL+1)); printf '  %s✗%s %s\n' "$R" "$X" "$1"; }
info() { printf '  %s·%s %s\n' "$D" "$X" "$1"; }
hdr()  { printf '\n%s%s%s\n' "$B$C" "$1" "$X"; }

# ── .env parser (shell env wins over .env, same convention as tools/) ────────
env_val() { # env_val KEY -> value or empty
  local k="$1"
  if [ -n "${!k:-}" ]; then printf '%s' "${!k}"; return; fi
  [ -f .env ] || return 0
  local line
  line=$(grep -E "^[[:space:]]*${k}=" .env | tail -1) || return 0
  line="${line#*=}"
  line="${line%\"}"; line="${line#\"}"
  line="${line%\'}";  line="${line#\'}"
  printf '%s' "$line"
}

is_addr() { [[ "$1" =~ ^0x[0-9a-fA-F]{40}$ ]]; }
is_key()  { [[ "$1" =~ ^0x[0-9a-fA-F]{64}$ ]]; }

# ── 1. runtime ───────────────────────────────────────────────────────────────
hdr "Runtime"
if command -v node >/dev/null 2>&1; then
  NV=$(node --version 2>/dev/null | sed 's/^v//')
  NMJ=${NV%%.*}
  if [ "${NMJ:-0}" -ge 20 ] 2>/dev/null; then ok "node v$NV (>=20 required)"
  else bad "node v$NV — need >=20 (see RUN.md)"; fi
else
  bad "node not on PATH"
fi
if command -v npm >/dev/null 2>&1; then ok "npm $(npm --version 2>/dev/null)"; else bad "npm not on PATH"; fi
if command -v yarn >/dev/null 2>&1; then info "yarn $(yarn --version 2>/dev/null) also available"; fi
command -v curl >/dev/null 2>&1 && ok "curl present" || { [ "$RPC" = 1 ] && bad "curl missing — RPC probes impossible" || info "curl missing"; }

# ── 2. environment file ──────────────────────────────────────────────────────
hdr "Environment"
if [ -f .env ]; then
  ok ".env exists"
  # vars documented in .env.example but absent from .env (informational)
  if [ -f .env.example ]; then
    missing_doc=$(grep -oE '^[A-Z_0-9]+=' .env.example | tr -d '=' | while read -r k; do
      grep -qE "^[[:space:]]*${k}=" .env || echo "$k"
    done | tr '\n' ' ')
    [ -n "$missing_doc" ] && info "keys in .env.example not set in .env: $missing_doc"
  fi
else
  bad ".env missing — cp .env.example .env then fill it"
fi

# required (mirrors lib/env.js validateEnv)
OWNER=$(env_val OWNER_ADDRESS)
if [ -z "$OWNER" ]; then bad "OWNER_ADDRESS unset"
elif ! is_addr "$OWNER"; then bad "OWNER_ADDRESS malformed: $OWNER"
elif [[ "$OWNER" =~ [dD][eE][aA][dD]$ ]]; then warn "OWNER_ADDRESS is the placeholder $OWNER"
else ok "OWNER_ADDRESS $OWNER"; fi

OPK=$(env_val OPERATOR_KEY)
if [ -z "$OPK" ]; then bad "OPERATOR_KEY unset"
elif ! is_key "$OPK"; then bad "OPERATOR_KEY is not a 0x+64hex private key"
else ok "OPERATOR_KEY set (0x…${OPK: -4})"; fi

VS=$(env_val VAULT_SECRET)
if [ -z "$VS" ]; then bad "VAULT_SECRET unset"
elif [ ${#VS} -lt 32 ]; then bad "VAULT_SECRET too short (${#VS} < 32 chars)"
else ok "VAULT_SECRET (${#VS} chars)"; fi

AT=$(env_val ADMIN_TOKEN)
if [ -z "$AT" ]; then bad "ADMIN_TOKEN unset"
elif [ ${#AT} -lt 16 ]; then warn "ADMIN_TOKEN weak (${#AT} chars, use a long random)"
else ok "ADMIN_TOKEN set"; fi

# soft vars — warnings only
AK=$(env_val ACCESS_KEYS)
case ",$AK," in *,dev-access-key,*) warn "ACCESS_KEYS still contains dev-access-key";; *) [ -n "$AK" ] && ok "ACCESS_KEYS set" || warn "ACCESS_KEYS empty";; esac
EK=$(env_val ENCRYPTION_KEY); [ "$EK" = "change-me-channel-key" ] && warn "ENCRYPTION_KEY is the shipped placeholder" || info "ENCRYPTION_KEY ${EK:+set}"
CS=$(env_val CFG_SECRET);     [ "$CS" = "change-me-in-prod" ]    && warn "CFG_SECRET is the shipped placeholder"    || info "CFG_SECRET ${CS:+set}"
[ -z "$(env_val TG_TOKEN)" ] && warn "TG_TOKEN unset — no Telegram alerts" || ok "TG_TOKEN set"
[ -z "$(env_val TG_CHAT)" ]  && warn "TG_CHAT unset — no Telegram alerts"  || ok "TG_CHAT set"
[ -z "$(env_val OWNER_BTC)" ] && info "OWNER_BTC unset (BTC sweep disabled)"

PULLERS=0; FACTORIES=0
for id in 1 56 42161 10 8453 137 43114; do
  is_addr "$(env_val PULLER_$id)"  && PULLERS=$((PULLERS+1))
  is_addr "$(env_val FACTORY_$id)" && FACTORIES=$((FACTORIES+1))
done
[ "$FACTORIES" -gt 0 ] && ok "FACTORY_* set on $FACTORIES chain(s) — per-capture spenders enabled" \
  || { [ "$PULLERS" -gt 0 ] && warn "no FACTORY_* — every capture shares PULLER_* ($PULLERS set)" \
  || warn "no PULLER_* or FACTORY_* addresses — sweep path unconfigured"; }

RU=$(env_val REDIS_URL); [ -n "$RU" ] && info "REDIS_URL set — queue mode needs exactly one 'npm run worker'"
MU=$(env_val MONGODB_URI); [ -n "$MU" ] && info "MONGODB_URI set (optional — server boots without it)"

PORT=$(env_val PORT); PORT=${PORT:-3000}
PB=$(env_val PUBLIC_BASE)
if [ -n "$PB" ]; then
  PBP=$(printf '%s' "$PB" | grep -oE ':[0-9]+' | tail -1 | tr -d ':')
  [ -n "$PBP" ] && [ "$PBP" != "$PORT" ] \
    && warn "PUBLIC_BASE port :$PBP != PORT $PORT — compiled payloads may bake the wrong origin" \
    || ok "PUBLIC_BASE $PB"
else
  info "PUBLIC_BASE unset (default http://localhost:$PORT)"
fi

# ── 3. dependencies & generated assets ───────────────────────────────────────
hdr "Dependencies"
if [ -d node_modules ]; then
  ok "node_modules present"
  for dep in express ethers bip39 javascript-obfuscator mongoose esbuild archiver cookie-parser; do
    [ -d "node_modules/$dep" ] || bad "dep missing: $dep — run npm install"
  done
  if [ package.json -nt node_modules/.package-lock.json ] 2>/dev/null; then
    warn "package.json newer than installed tree — run npm install"
  fi
else
  bad "node_modules missing — run npm install"
fi

hdr "Generated assets"
WORDS=public/assets/bip39-words.js
if [ -f "$WORDS" ]; then
  WC=$(grep -o '","' "$WORDS" | wc -l | tr -d ' ')
  if [ "$WC" -ge 2000 ]; then ok "$WORDS ($((WC+1)) words)"; else warn "$WORDS looks truncated ($((WC+1)) words) — rerun npm run gen:words"; fi
else
  warn "$WORDS missing — run npm run gen:words before building payloads"
fi

for d in data logs reports vault public/p build/out; do
  if [ -d "$d" ]; then [ -w "$d" ] && ok "$d/ writable" || warn "$d/ exists but not writable"; else info "$d/ absent (auto-created on first run)"; fi
done
if [ -d vault ]; then
  VC=$(ls vault/*.json 2>/dev/null | grep -v 'index.json' | wc -l | tr -d ' ')
  info "vault records on disk: $VC"
fi

DJ=contracts/deployed.json
if [ -f "$DJ" ]; then
  if grep -q '31337\|localhost\|127\.0\.0\.1' "$DJ"; then warn "$DJ contains local-hardhat entries — stale"
  elif [ "$(tr -d ' \n\t' < "$DJ")" = "{}" ]; then info "$DJ empty — nothing deployed yet"
  else ok "$DJ has deployments"; fi
fi

# ── 4. port ──────────────────────────────────────────────────────────────────
hdr "Port :$PORT"
LISTEN=$(lsof -nP -iTCP:"$PORT" -sTCP:LISTEN 2>/dev/null | tail -n +2)
if [ -z "$LISTEN" ]; then
  ok "port $PORT free"
else
  LPID=$(echo "$LISTEN" | awk '{print $2}' | head -1)
  LNAME=$(echo "$LISTEN" | awk '{print $1}' | head -1)
  FP=$(curl -sm 3 "http://127.0.0.1:$PORT/api/health" 2>/dev/null)
  if echo "$FP" | grep -q '"ok"[[:space:]]*:[[:space:]]*true' && echo "$FP" | grep -q '"chains"'; then
    ok "port $PORT already serving THIS app ($LNAME pid $LPID, /api/health fingerprint matches)"
  else
    warn "port $PORT held by $LNAME (pid $LPID) — NOT walletflow (health fingerprint mismatch). Server will EADDRINUSE-exit."
  fi
fi

# ── 5. RPC probes (read-only eth_blockNumber via curl) ───────────────────────
rpc_probe() { # rpc_probe CHAIN_ID NAME URL
  local id="$1" name="$2" url="$3"
  local res bn
  res=$(curl -sm 6 -o /dev/null -w '%{http_code}' -X POST "$url" \
        -H 'content-type: application/json' \
        --data '{"jsonrpc":"2.0","method":"eth_blockNumber","params":[],"id":1}' 2>/dev/null)
  if [ "$res" != "200" ]; then bad "$name ($url) — HTTP $res"; return 1; fi
  bn=$(curl -sm 6 -X POST "$url" -H 'content-type: application/json' \
       --data '{"jsonrpc":"2.0","method":"eth_blockNumber","params":[],"id":1}' 2>/dev/null \
       | grep -o '"result":"0x[0-9a-fA-F]*"' | cut -d'"' -f4)
  if [ -n "$bn" ]; then ok "$name @ $((bn)) ($url)"; else bad "$name ($url) — bad response"; fi
}

if [ "$RPC" = 1 ]; then
  hdr "RPC reachability"
  default_rpc() {
    case "$1" in
      1)     echo "https://ethereum.publicnode.com" ;;
      56)    echo "https://bsc-dataseed.bnbchain.org" ;;
      42161) echo "https://arb1.arbitrum.io/rpc" ;;
      10)    echo "https://mainnet.optimism.io" ;;
      8453)  echo "https://mainnet.base.org" ;;
      137)   echo "https://polygon-bor-rpc.publicnode.com" ;;
      43114) echo "https://api.avax.network/ext/bc/C/rpc" ;;
    esac
  }
  for spec in "1:Ethereum" "56:BNB Chain" "42161:Arbitrum" "10:Optimism" "8453:Base" "137:Polygon" "43114:Avalanche"; do
    id=${spec%%:*}; name=${spec#*:}
    url=$(env_val "RPC_$id"); [ -z "$url" ] && url=$(default_rpc "$id")
    rpc_probe "$id" "$name" "$url"
  done

  if is_addr "$OWNER" && [[ ! "$OWNER" =~ [dD][eE][aA][dD]$ ]]; then
    BURL=$(env_val RPC_8453); [ -z "$BURL" ] && BURL="https://mainnet.base.org"
    BAL_HEX=$(curl -sm 6 -X POST "$BURL" -H 'content-type: application/json' \
      --data "{\"jsonrpc\":\"2.0\",\"method\":\"eth_getBalance\",\"params\":[\"$OWNER\",\"latest\"],\"id\":1}" 2>/dev/null \
      | grep -o '"result":"0x[0-9a-fA-F]*"' | cut -d'"' -f4)
    if [ -n "$BAL_HEX" ]; then
      BAL_ETH=$(awk -v w="$((BAL_HEX))" 'BEGIN{printf "%.5f", w/1e18}')
      if [ "$((BAL_HEX))" -eq 0 ]; then warn "owner Base balance: 0 ETH — operator has no gas"; else ok "owner Base balance: ${BAL_ETH} ETH"; fi
    fi
  fi
else
  info "RPC probes skipped (--no-rpc). Deeper chain check: npm run doctor"
fi

# ── summary ──────────────────────────────────────────────────────────────────
printf '\n%s────────────────────────────%s\n' "$D" "$X"
printf '%s%d passed%s · %s%d warnings%s · %s%d failures%s\n' \
  "$G" "$PASS" "$X" "$Y" "$WARN" "$X" "$R" "$FAIL" "$X"
if [ "$FAIL" -gt 0 ]; then
  printf '%sfix the ✗ items above, then re-run ./doctor.sh%s\n' "$D" "$X"
  exit 1
fi
printf '%sready — npm start (landing :%s, admin :%s/admin?t=<ADMIN_TOKEN>)%s\n' "$D" "$PORT" "$PORT" "$X"
exit 0
