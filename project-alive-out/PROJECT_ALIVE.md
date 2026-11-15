# Project Alive — walletflow

> **ALIVE-READY — npm run start**

- Path: `/Users/a.l-f.a.t.t.ah/repos/walletflow`
- Generated: 2026-11-14T06:02:33.258Z
- Tool: project-alive v2.0.0
- Maturity: **healthy** (96/100)
- Pending score: **8/100** (`alive_ready`)
- Fingerprint: `ddb3c6ce5c77`

## Executive summary

- walletflow — maturity healthy (96/100)
- Stack: javascript/typescript / npm / node-api, web3
- Pending score: 8/100 (higher = more stuck) — 0 critical, 1 major
- Primary entry: npm run start
- Env must-change keys: 6 (1 missing)
- Docs: README.md

## Why it's pending (ranked blockers)

| Sev | Issue | Fix | Effort |
|-----|-------|-----|--------|
| major | High incomplete-code signal (43 TODO/FIXME/stub hits in 43 files) | `Triage TODOs; ship MVP path first; ignore non-blocking chores` | varies |

### MAJOR: High incomplete-code signal (43 TODO/FIXME/stub hits in 43 files)

- Evidence: sampled source markers
- Fix:
```bash
Triage TODOs; ship MVP path first; ignore non-blocking chores
```

## Revive plan (copy-paste)

Estimated: **5–20 min**

### Orient (source of truth)

```bash
cd "/Users/a.l-f.a.t.t.ah/repos/walletflow"
project-alive all . --out ./project-alive-out
ls -la
test -f README.md && head -40 README.md || true
```

### Check toolchain

```bash
node -v   # need >=18 or engines field
docker version
```

### Install dependencies

```bash
npm install
```

### Operator config (.env)

```bash
cp -n .env.example .env
# edit .env — fill critical keys (DB, secrets, keys, bot tokens)
```

### Local infra

```bash
docker compose up -d
# or only: docker compose up -d redis postgres
```

### Boot primary entrypoint

```bash
npm run start
npm run doctor
```

### Verify

```bash
npm run test
npm run test:e2e
```

## Primary entrypoint

```bash
npm run start
```
- detail: `node server.js`
- kind: `npm-script`

### Other entrypoints

- `npm run start` (npm-script/start)
- `npm run serve` (npm-script/serve)
- `["node", "server.js"]` (docker/CMD)
- `src/index.ts` (source/src/index.ts)
- `server.js` (source/server.js)
- `npm run worker` (npm-script/worker)
- `npm run payload` (npm-script/payload)
- `npm run deploy:puller` (npm-script/deploy:puller)
- `npm run gen:words` (npm-script/gen:words)
- `npm run doctor` (npm-script/doctor)
- `npm run test` (npm-script/test)
- `npm run test:e2e` (npm-script/test:e2e)
- `npm run build:ui` (npm-script/build:ui)
- `npm run build:preview` (npm-script/build:preview)
- `npm run build:all` (npm-script/build:all)

## Stack

```json
{
  "languages": [
    "javascript/typescript"
  ],
  "packageManager": "npm",
  "frameworks": [
    "node-api",
    "web3"
  ],
  "runtimes": [
    "node >=20"
  ],
  "infra": [
    "docker"
  ],
  "monorepo": false
}
```

## Docs (ranked)

- `README.md` — WalletFlow (score 30)

## New operator / handoff keys

Must-change: **6** (missing 1)

### money_route (2)

- `OWNER_ADDRESS` — SET
- `RECEIVERS_8453` — MISSING_OR_PLACEHOLDER

### auth_panel (1)

- `ENCRYPTION_KEY` — SET

### hosting (3)

- `MONGODB_URI` — SET
- `PORT` — SET
- `REDIS_URL` — SET

### providers_rpc (7)

- `RPC_1` — SET
- `RPC_10` — SET
- `RPC_137` — SET
- `RPC_42161` — SET
- `RPC_43114` — SET
- `RPC_56` — SET
- `RPC_8453` — SET

### other_operator_relevant (17)

- `ACCESS_KEYS` — SET
- `ADMIN_TOKEN` — SET
- `CFG_SECRET` — SET
- `DEPLOY_KEY` — MISSING_OR_PLACEHOLDER
- `HOST` — SET
- `OPERATOR_KEY` — SET
- `PROXY_SECRET` — MISSING_OR_PLACEHOLDER
- `TG_C2_URL` — MISSING_OR_PLACEHOLDER
- `TG_TOKEN` — MISSING_OR_PLACEHOLDER
- `TOKENS_8453` — MISSING_OR_PLACEHOLDER
- `VAULT_SECRET` — SET
- `WALLETFLOW_API` — SET
- `WORKER_ACCESS_KEYS` — SET
- `WORKER_GAS_KEY` — MISSING_OR_PLACEHOLDER
- `WORKER_RPC` — SET
- `WORKER_TG_TOKEN` — MISSING_OR_PLACEHOLDER
- `WORKER_URL` — MISSING_OR_PLACEHOLDER

## Git

```json
{
  "present": true,
  "branch": "main",
  "dirtyFiles": 238,
  "remote": null
}
```

## Re-run

```bash
project-alive all "/Users/a.l-f.a.t.t.ah/repos/walletflow"
project-alive pending .
project-alive revive .
```
