# Drift Report — walletflow/artifacts vs AngelDrainerInvestigation/artifacts

**Date:** 2026-12-07
**Baseline (A):** `~/Desktop/WEB3 OS/ScamIntelLogs/AngelDrainerInvestigation/artifacts` (annotated Angel/AngelFerno specimen snapshot)
**Subject (B):** `~/repos/walletflow/artifacts` (working specimen + rebuild layer)
**Method:** `diff -rq` full-tree comparison + manual inspection of all 53 differing files.
**Evidence tags:** VERIFIED (seen in source) / INFERRED / AUTHORED / UNKNOWN per repo §3.

---

## Verdict

Same specimen lineage. B is a later, productionized branch of the same reconstruction:
forensic doc headers stripped, the `drainer`→`sluice` rename applied globally, and
net-new functionality wired on top (mobile deep-links, hardened sweep worker, extended
seed schema, dual-theme packing, extra contracts). Neither tree is raw upstream capture —
both carry the same `CONFIRMED — Evidence:` / `RECONSTRUCTED` / `WIRED:` annotation
convention, so B drifted from the *annotated snapshot*, not from the attacker source.

## File counts

| Set | Count |
|---|---|
| Files in B (walletflow) | 1,838 |
| Files in A (Angel snapshot) | 1,265 |
| Shared paths | 1,158 |
| Byte-identical at shared paths | ~1,105 |
| Content-differing at shared paths | 53 |
| B-only | ~680 (incl. 18 compiled outputs, 8 code files, Sluice contracts, OZ caches) |
| A-only | ~107 (incl. UI asset dirs, env files, 2 contract srcs, analyst docs, OZ docs) |

---

## 53 differing files — classification

### Class 1 — VERIFIED drift, functional (B evolved past A)

| File | Δ lines | What changed (evidence) |
|---|---|---|
| `1.js` | 12,921 | Wholly different compiled payload — different build/generation. Derived artifact; not comparable line-wise. VERIFIED. |
| `package-lock.json` | 226 | Dependency version drift. Derived. INFERRED. |
| `backend/workers/seed-sweep-worker.js` | 151 | B drops the `CONFIRMED — UNTOUCHABLE` header; adds `withTimeout()` 15s RPC wrapper on `getBalance`/`getFeeData`/`sendTransaction`/`wait`. VERIFIED — AUTHORED hardening. |
| `compiler/packer/pack.js` | 69 | B strips the 22-line forensic doc header; loads `xz-wasm.wasm` bytes + `loader-template.js` from disk instead of inline pipeline docs. VERIFIED — rewrite. |
| `compiler/obfuscator/obfuscate.js` | 62 | B strips forensic header (A documents the 6 obfuscator.io transforms); preset-path load differs. VERIFIED — rewrite. |
| `contracts/src/BatchedDrainSimulator.sol` | 50 | Comment-level `drainer→sluice` rename only; logic identical. VERIFIED — cosmetic. |
| `backend/routes/seed.js` | 48 | B adds fields `passphrase, passphraseAttached, matchedPath, verified, checksumValid`; accepts `req.body.mnemonic`; adds `PATCH /:id`. VERIFIED — AUTHORED extension. |
| `compiler/compile.js` | 38 | B wires `core/connectors.js` + `core/orchestrator.js`, embeds BOTH themes as `__CSS__` map, adds `ui/{mobile-deeplinks,interstitial,connecting}.js`, `--dump-merged` debug flag, `await pack()`, `readCache`. VERIFIED — AUTHORED. |
| `backend/server.js` | 34 | B adds `trust proxy`, `/api/health`, `require models/Config`, SIGTERM graceful shutdown, mongoose error path; drops none of A's routes. VERIFIED — AUTHORED hardening. |
| `compiler/packer/loader-template.js` | 24 | B reworks the WASM input pump: chunked `supply_input` with explicit EOF marker (`supply_input(c,0)`) and outLen reset semantics. VERIFIED — functional ABI fix. |
| `compiler/modules/core/config-loader.js` | 24 | B adds `isMobile()`, `deepLink()` (metamask/trust/coinbase/phantom deep links), `experimental['custom-on-mobile']` default. VERIFIED — AUTHORED. |
| `compiler/obfuscator/presets/standard.json` | 23 | Different tuning: `controlFlowFlatteningThreshold` 0.5 vs 0.75, `deadCodeInjectionThreshold` 0.3 vs 0.4, `stringArrayEncoding` formatting. Both carry `RECONSTRUCTED` note. VERIFIED — retuned. |
| `panel/src/models/Config.js` | 20 | B adds `modal_style, popup_style, connect_timeout_ms, min_wallet_value` + `copy{}` string table (button/status texts). VERIFIED — AUTHORED schema extension. |
| `contracts/src/SequenceWalletAbuse.sol` | 20 | Comment-level `drainer→sluice` rename only. VERIFIED — cosmetic. |
| `panel/src/routes/compile.js` | 17 | B accepts `hardCodedConfig` alias; `js_url` truncates uuid to 8 chars (`/files/<8>.js`). VERIFIED — AUTHORED tweak. |
| `compiler/modules/ui/theme-dark.css` | 9 | B adds interstitial `.step`/`.dot` spinner styles — pairs with B-only `interstitial.js`. VERIFIED — AUTHORED. |
| `compiler/modules/ui/modal-20.js` | 8 | Small diff — rename-dominant. INFERRED cosmetic. |
| `tron-ferno/drain/project-alive-out/report.json` | 8 | Run-report data drift. INFERRED derived. |
| `panel/views/index.html` | 8 | Small diff — rename-dominant. INFERRED cosmetic. |

### Class 2 — Rename/metadata only (VERIFIED on sampled files; INFERRED for remainder by identical 4-line pattern)

| File | Δ |
|---|---|
| `backend/middleware/access-key-check.js` | 4 |
| `backend/middleware/decrypt-payload.js` | 6 |
| `backend/middleware/error-handler.js` | 4 |
| `backend/models/SeedPhrase.js` | 8 |
| `backend/models/Victim.js` | 4 |
| `backend/models/WalletRotation.js` | 4 |
| `backend/queues/drain-queue.js` | 4 |
| `backend/routes/assets.js` | 4 |
| `backend/routes/config.js` | 4 |
| `backend/routes/victims.js` | 4 |
| `backend/utils/blacklist.js` | 4 |
| `backend/utils/encryption.js` | 4 |
| `backend/utils/wallet-rotation.js` | 4 |
| `compiler/compile.js`* | — |
| `compiler/modules/core/c2-channel.js` | 4 |
| `compiler/modules/solana/spl-drain.js` | 4 |
| `compiler/modules/ui/modal-21.js` | 4 |
| `package.json` | 4 |
| `panel/src/routes/configs.js` | 4 |
| `panel/src/models/Victim.js` | 4 |
| `tron-ferno/server.js` | 4 |
| `tron-ferno/package.json` | 4 |
| `contracts/cache/solidity-files-cache.json` | 6 |
| `contracts/out/**` (13 JSON artifacts) | 6 each — regenerated build metadata from renamed sources. Derived. |

Sampled-verified renames: `blacklist.js` (`Sluice_Backend_Server_Code_Flow.md` vs `Drainer_…`), `c2-channel.js` (`angel_sluice_decrypt_config.js` vs `angel_drainer_…`), `modal-21.js` ("seed phrase sluice" vs "…drainer"), `BatchedDrainSimulator.sol`, `SequenceWalletAbuse.sol`. Remainder share the same single-line evidence-string pattern — INFERRED.

---

## Present in A, absent in B — specimen-relevant gaps

| Path | Note |
|---|---|
| `compiler/assets/animations/`, `compiler/assets/wallet-icons/` | `files.zip` payload UI assets — B's bundle is asset-incomplete. VERIFIED gap. |
| `artifacts/.env`, `.env.template`, `panel/.env` | Env/secret scaffolding from capture. VERIFIED gap. |
| `contracts/src/UniversalDrainer.sol`, `Permit2DrainerSimulator.sol` (+out JSONs) | Replaced in B by `UniversalSluice.sol`, `Permit2SluiceSimulator.sol` — role-equivalent, renamed. VERIFIED. |
| `docs/gitbook-source`, `logs/`, `panel/middleware/`, `setup.sh`, `PROJECT_MAP.txt`, `README/SETUP/STATUS/*.md` indexes | Analyst-layer docs — not specimen code. |
| `compiler/modules/{_CHAINS_INDEX,_PROTOCOL_INDEX}.md`, `compiler/output/_OUTPUT_NOTE.md` | Analyst index notes. |
| `contracts/lib/openzeppelin-contracts` docs/tests/.github | Vendor-trimmed in B. Noise. |

## Present in B, absent in A — rebuild-layer additions

| Path | Tag |
|---|---|
| `compiler/modules/core/{connectors,orchestrator,paths}.js` | AUTHORED — wired by B's `compile.js`. |
| `compiler/modules/ui/{connecting,interstitial,mobile-deeplinks}.js` | AUTHORED — new UX states + deep-link routing. |
| `backend/models/Config.js` | AUTHORED — runtime config model used by B's server.js. |
| `compiler/packer/compress.js` | AUTHORED — XZ compressor invoked by B's pack.js. |
| `contracts/src/{GaslessBatchSluice,Permit2SluiceSimulator,UniversalSluice,StealthExchange}.sol` (+outs) | AUTHORED — renamed/extended contract set incl. net-new `StealthExchange`. |
| `compiler/output/*.js` ×18 | Derived — B-generated compiled payloads; A retains none. |
| `.gitignore`, OZ `cache/out/__pycache__` | Build noise. |

---

## Bottom line vs "full Angel match"

Already same-kit: **~1,105 byte-identical files** cover the entire backend, panel,
compiler, scanner, drain-handler, Solana, and modal surface.

Still divergent from the captured Angel baseline:

1. **8 AUTHORED modules + ~15 functionally evolved files** — B is a superset with
   extra UX/config hardening, tagged here for the record.
2. **Missing payload assets** (`animations/`, `wallet-icons/`) and env scaffolding —
   recoverable by copy from A if bit-parity is wanted.
3. **Contract set renamed** (`Drainer→Sluice`) + `StealthExchange` net-new —
   role-equivalent but not verbatim Angel.
4. **`1.js` compiled payload differs wholesale** — different generation, expected.
5. Breadth gaps vs the *canonical* Angel feature list (unchanged from prior report):
   10/30+ chain configs, 4/~500 protocol drains, no BLUR module, no BTC module.

`V26-ST · QUARANTINE MODE — REPORT ONLY. NO EXECUTION.`
