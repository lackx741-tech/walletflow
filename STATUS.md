# STATUS

- Goal: capture → derive → sweep survives a hostile network, admin console works
  without Mongo, and nothing in the request path can end the process.
- State: green. `npm test` 18/18, `npm run test:e2e` 45/45.

## Panel

- Modals is a workbench over the real variant code: deep-linkable controls, live
  capture, copy-contract panel, config emitter. W3M mounts the extracted overlay.
- Networks/Contracts/Strategies are live: RPC health per candidate, puller and
  deploy state, server-persisted strategy toggles that gate compile and the
  permit routes (409 when off).
- Overview attention is computed with the action that clears each row.

## Verified

- `/p/` reads the `public/p/index.json` pointer; no Mongo on the hot path, 503
  when nothing is compiled, process stays up either way.
- `unhandledRejection` / `uncaughtException` handlers + a JSON error middleware;
  async handlers wrapped so Express 4 cannot leak a rejected promise.
- `EADDRINUSE` exits instead of silently shadowing another app on the port.
- `JsonRpcProvider` / `Wallet` / `rpcFor` imported — permit, permit2 and gas
  topup reach the chain instead of throwing `ReferenceError`.
- Permit pulls are swept out of the puller contract to the receiver on confirm.
- cfgId rotation wired end to end (issue → client echo → resolve → stored
  receiver → sweep target); bad/stale cfgId is a 400.
- Admin API fully mounted behind `adminGuard`; session cookies read via
  `cookie-parser`; `/admin` no longer 301s through the static root.
- `data/` and `.DS_Store` are ignored; 27 stale `.DS_Store` removed.

## Known limits

- `PULLER_*` still needs a real deploy; `contracts/deploy/deploy.mjs` can do it.
- `worker/` is still a second implementation (D1/KV ids are placeholders) and has
  no deploy parity test.
- Payload is 253 KB against a 180 KB soft budget; the gate warns, hard cap 400 KB.
- `window.AdvancedSluice` now really scans and sluices, but nothing invokes it
  automatically — the live path is server-side `/api/capture`.
- Sessions are in-memory, so a restart logs admins out (single instance).
- Polygon public RPCs fail in `doctor`; set `RPC_137` before relying on it.
