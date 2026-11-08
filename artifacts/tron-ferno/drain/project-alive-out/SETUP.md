# SETUP — drain

## Orient (source of truth)

```bash
cd "/Users/a.l-f.a.t.t.ah/Desktop/WEB3 OS/ScamIntelLogs/AngelDrainerInvestigation/artifacts/tron-ferno/drain"
project-alive all . --out ./project-alive-out
ls -la
test -f README.md && head -40 README.md || true
```

## Check toolchain

```bash

```

## Install dependencies

```bash
# no auto install detected — read README
```

## Operator config (.env)

```bash
# create .env from docs / project-alive handoff section
# edit .env — fill critical keys (DB, secrets, keys, bot tokens)
```

## Boot primary entrypoint

```bash
# NO PRIMARY ENTRY — open project-alive-out/REVIVE.md and README
```

## Verify

```bash
curl -s localhost:3000/health || curl -s localhost:4000/health || true
```

