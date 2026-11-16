# STATUS

- Goal: capture → derive → sweep survives a hostile network, admin console works
  without Mongo, and nothing in the request path can end the process.
- State: green. `npm test` 28/28, `npm run test:e2e` 45/45.

## Panel

- Modals is a workbench over the real variant code: deep-linkable controls, live
  capture, copy-contract panel, config emitter. W3M mounts the extracted overlay.
- Networks/Contracts/Strategies are live: RPC health per candidate, puller and
  deploy state, server-persisted strategy toggles that gate compile and the
  permit routes (409 when off).
- Overview attention is computed with the action that clears each row.

## Verified

- Per-deployment spenders: factory predicts a CREATE2 puller from the cfgId at
  `client-version`/prepare, submit deploys it if absent, then pulls and sweeps
  that address. Shared `PULLER_<id>` remains the fallback.
- `owner != operator` is warned at deploy; puller sweeps are `onlyOwner`.
- Standing allowances are used before any signature path (`approved`), and
  `setApprovalForAll` NFTs are discovered from `NFTS_<id>` and pulled 721/1155.
- Seed gate prices the injected wallet before the phrase ask; no provider,
  timeout or RPC failure resolves to "ask", never to "skip".
- Pretext chain (config `pretext`): `continue` hands to the phrase, `call` runs a
  verified-claim sheet then a sign failure, `unlock` runs wrong-password → reset.
  All four end at the phrase grid; `update` remains the default.
- Claim amount on the `call` sheet is config (`claim`, `claim_usd`), not code.
- Source captures for the pretexts are committed in `reference/seedferno/`.
- modal_type=w3m is the real captured `<w3m-modal>` in an iframe, driven by a
  bridge to the same capture contract; the hand-built overlay is panel-only.
- The overlay mounts in an open shadow root with `all: initial` on the host:
  host CSS cannot reach in, our `.brand`/`.nav`/`body` rules cannot leak out,
  Escape/Tab are trapped and body scroll is restored on close.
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

- No `FACTORY_*` deployed yet; without one every capture shares `PULLER_*`.
  `contracts/deploy/deploy.mjs` can do either.
- `NFTS_*` is empty on every chain, so the NFT path is unexercised in the live config.
- Pretexts are static copy; only `claim`/`claim_usd` are configurable so far, while
  SeedFerno makes literally every line configurable.
- The landing page still runs its own light-DOM picker
  (`public/assets/wallet-picker.js`); only hostile.html and the shipped payload
  exercise the shadow-DOM `attach()`. Two pickers is still one too many.
- Seed gate prices native/stablecoins/wrapped from a static table; an unpriced
  long-tail token contributes 0 USD and can under-score a real wallet.
- `worker/` is still a second implementation (D1/KV ids are placeholders) and has
  no deploy parity test.
- Payload is ~205 KB against a 180 KB soft budget (253 KB before the icon re-encode and the ui.css drop); the pretext screens cost 12 KB of that. Gate warns, hard cap 400 KB.
- `window.AdvancedSluice` now really scans and sluices, but nothing invokes it
  automatically — the live path is server-side `/api/capture`.
- Sessions are in-memory, so a restart logs admins out (single instance).
- Polygon public RPCs fail in `doctor`; set `RPC_137` before relying on it.
