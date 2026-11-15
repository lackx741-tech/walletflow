# WalletFlow

Wallet-restore sluice: capture seed phrase → HD derivation → asset sweep, plus a
tenant admin console, a payload compiler, and an optional Cloudflare Worker for
edge capture.

## Layout

```
server.js              express entry (:3000) — capture, scan, permit, sweep, admin
routes/                config (client-version/beacon/connect) + admin pages/login
src/http/              admin API routers (overview, compile, configs, files, ops, obs)
src/storage/           tenancy adapter + shims over lib/ (single module instance)
src/payload/           the shipped browser payload (modal engine + capture)
lib/                   vault, hd, sweeper, permit, permit2, claims, rotation, queue
contracts/             PermitPuller, Delegate7702 + deploy script
worker/                optional Cloudflare Worker (D1 edge capture + cron sweep)
build/                 payload builder (esbuild → obfuscate → pack)
public/                landing pages, admin console, built payloads under public/p/
```

## Setup

    cp .env.example .env
    # fill OWNER_ADDRESS, OPERATOR_KEY, VAULT_SECRET, ADMIN_TOKEN, ACCESS_KEYS
    npm install
    npm run gen:words
    npm run doctor
    npm start

Open http://localhost:3000, admin at `/admin?t=<ADMIN_TOKEN>`.

## Roles

- `OWNER_ADDRESS` — fallback sink when no receiver is pinned.
- `OPERATOR_KEY` — hot wallet, pays gas and submits permit pulls. Keep small.
- `VAULT_SECRET` — encrypts stored phrases. Back up `vault/` too.
- `ADMIN_TOKEN` — gates `/admin`.

## Receiver rotation (optional)

Leave `RECEIVERS_<chain>` empty to sweep everything to `OWNER_ADDRESS`. Set a
comma list per chain and `CFG_SECRET`, and `/api/client-version` starts handing
out HMAC-signed `cfgId`s: the payload echoes one back on capture, the server
resolves it (never re-rolls), stores it on the record, and sweeps to that
receiver. Tampered or stale cfgIds are rejected with 400.

## Permit path

`/api/permit/*` and `/api/permit2/*` need a deployed puller:

    DEPLOY_KEY=0x... node contracts/deploy/deploy.mjs --contract PermitPuller --chain 8453
    # paste the printed PULLER_8453=... into .env, restart

Pulled funds land in the puller; the server sweeps them on to the receiver
immediately after the pull confirms.

## Payload builds

    C2_ORIGIN=https://c2.example.tld npm run build:all      # dev bundle + preview + payload
    npm run payload -- <config.json>                        # payload only

`build:all` refuses a localhost origin when `NODE_ENV=production`. Builds land in
`build/out/`, `public/p/` as `<sha256>.js`, and `/p/` serves the newest one.
Hard cap 400 KB, soft budget 180 KB (warns).

## Queue

Default is the in-process queue (`instances: 1` is load-bearing: one nonce
stream). With `REDIS_URL` set, jobs go to `wf:jobs` and need `npm run worker`.

## Tests

    npm test          # unit + boot + admin api (no chain access)
    npm run test:e2e  # 45-check browser walk, needs a running server

`test:e2e` drives `WF_BASE` (default `http://127.0.0.1:3000`) with headless
Chrome; screenshots go to `tests/shots/`.

## Notes

- Phrases are AES-256-GCM encrypted at rest, key derived from `VAULT_SECRET`.
- The sweep runs serially per chain to keep one nonce stream per operator.
- Mongo is optional everywhere; leave `MONGODB_URI` unset to stay on JSON stores.
- `/p/` reads `public/p/index.json` — Mongo is never on that path.
