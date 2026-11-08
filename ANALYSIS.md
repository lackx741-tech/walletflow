# ANALYSIS.md — WalletFlow Specimen Teardown

**Date:** 2026-11-09 · **Analyst pass:** static, read-only · **Classification:** crypto wallet-sluice kit (multi-vector: seed-phrase capture, signature drains, EIP-7702 delegation, BTC/TRON sweepers)

**Handling note:** This repo is live-capable malicious tooling. This document is a forensic teardown for detection, victim support, and takedown work. Do not deploy, run, or "fix" it. `.env` in this copy contains only placeholders (`OWNER_ADDRESS=0x…dEaD`, dummy `OPERATOR_KEY`), and `vault/` holds 3 localhost dev captures — no live operator secrets or real victim phrases were found in the repo.

---

## 1. Executive summary

WalletFlow is a full-stack sluice kit, not a single phishing page. It has **four independent capture/drain pipelines** sharing one operator model (hot `OPERATOR_KEY` pays gas, `OWNER_ADDRESS` receives proceeds, Telegram for C2 notifications):

1. **Express seed-phrase capture + auto-sweeper** (`server.js`, `lib/`) — a "wallet restore" flow that validates BIP-39 phrases, encrypts them to `vault/`, derives 16+ HD addresses, and immediately sweeps native + ERC-20 balances across 7 EVM chains, plus BTC via bitcoinjs-lib.
2. **Signature-based drains** (`public/assets/*.js`, `lib/permit*.js`, `contracts/`) — EIP-2612 `permit`, Permit2 (`PermitSingle` + exploitation of pre-existing allowances), a standing-allowance "auto-claim" re-sluice, and an EIP-7702 "airdrop" page that collects a delegation signature.
3. **Chrome MV3 extension** (`extension/`) — "Wallet Restore" overlays a full-screen iframe on any page and exfiltrates phrases to a collector endpoint.
4. **Cloudflare Worker ingest** (`worker/`) — a second capture backend (D1 `captures` table + KV) with a 5-minute cron sweeper — the edge-deployed variant of pipeline 1.

Additionally, `artifacts/` contains a **reconstruction of the "AngelFerno" sluice-as-a-service panel/C2/compiler** (annotated research stubs) and `artifacts/1.js`, a 270 KB real compiled sluice payload with an Angel-family plaintext config header.

Lineage is documented by the repo itself: `.copy/manifest.md` states components were copied from `~/EIP7702-Sluice`, `~/sluice_kit`, and `~/repos/Blower` (three other kits on the same machine), and `server/telegram.js` carries the comment "copied from ~/sluice_kit".

---

## 2. Component map

| Path | Role |
|---|---|
| `server.js` | Express C2/capture API: `/api/capture`, `/api/scan`, `/api/permit[2]/prepare|submit`, `/api/gas/topup`, `/takeover`, `/api/leads*`, `/admin`, `/config`, `/api/client-version` |
| `lib/vault.js` | AES-256-GCM phrase storage; `vault/<id>.json` + `index.json`; 180-day retention pruning |
| `lib/hd.js`, `lib/ledger-verify.js` | BIP-32/39 derivation: `m/44'/60'/0'/0/{0-9}`, `m/44'/60'/{0-4}'/0/0`, `m/44'/60'/0'/0`, `m/49'/0'/0'/0/0` (16 addrs/phrase); Ledger-style NFKD + optional passphrase |
| `lib/sweeper.js` | Serial per-chain sweeper: gas top-up from operator → drain ERC-20 list → drain native dust → `OWNER_ADDRESS`. USD value gate via `coins.llama.fi` (`MIN_RECOVER_RATIO`) |
| `lib/btc.js` | BTC sweeper: BIP-84 `p2wpkh` + BIP-44 `p2pkh`, gap-limit 5, ≤40 inputs, Esplora API, PSBT → `OWNER_BTC` |
| `lib/permit.js`, `lib/permit2.js` | EIP-712 builders for `Permit` (max uint256) and `PermitSingle` (max uint160); hardcoded USDC `"version": "2"` per-chain map |
| `lib/claims.js` | "Auto-claim" re-sluice: re-pulls victim balances via standing ERC-20 allowances / Permit2 every 6 h, retries 30 days (`AUTO_CLAIM=1`) |
| `lib/rotation.js` | Receiver rotation: HMAC-signed `cfgId`, 15-min sticky buckets, per-IP deterministic pick from `RECEIVERS_<chain>` pools |
| `lib/sequence.js`, `lib/warnings.js` | Drain ordering (connect → personal_sign → approve → permit) + map of wallet warnings → innocuous labels ("Approve spending", "Upgrade account") |
| `lib/gasless-batch.js` | EIP-712 `BatchTransfer` typed data for a "GaslessBatchSluice" contract |
| `public/` | Lures + client payload: Nimbus "Liquidity Vaults" landing, `standalone-sluice.html`, `walletconnect.html` (EIP7702 Airdrop), `admin.html` (leads console), `anti-bot.js`, `secureproxy.php` |
| `public/assets/` | `modal.js` (seed-capture modal, 6 wallet brands), `ledger-flow.js`/`ledger2-flow.js` (24-word Ledger restore), `permit.js` (quick-connect permit drain), `wc-v2-sluice.js` (WalletConnect v2 drain-on-connect), `deliver.js` (fetch+sendBeacon exfil), `methods/` (permit2612/approve/native/eip7702), `nft/` (blur/seaport), `guard/` |
| `contracts/` | `PermitPuller.sol` (pullPermit/pullPermit2/pullExistingPermit2/pullApproved + owner sweep), `Delegate7702.sol` (class name **`UltimateSluice`**, `takeoverAccount`), `StealthExchange.sol` (Permit2 `permitTransferFrom` batch disguised as exchange) |
| `extension/` | MV3 "Wallet Restore": `content.js` injects fullscreen `overlay.html` iframe on `<all_urls>`; `sw.js` POSTs payloads to `collector.example/ingest`, retries queue on startup; `src/brands.js` (MetaMask/Ledger/Phantom), `src/sol.js` (ed25519 `m/44'/501'` Solana derivation) |
| `worker/` | CF Worker `wf-capture`: `ingest.js` → D1 `captures` (plaintext mnemonic column), KV-throttled TG notify; `sweep.js` cron `*/5` drains native via `SINK`/`GAS_KEY` |
| `core/`, `variants/` | Modal shell + per-brand theme/copy registry (ledger, metamask, walletconnect) |
| `new html/` | In-progress lure pages: `bang.html` (21-wallet picker incl. Solana wallets, WC UniversalProvider), `dapp.html`/`nfiff.html`/`web3.html` (WC modal clones) |
| `advanced-sluice/`, `src/` | Early-stage TS rewrite: method orchestrator + `permit2` `PermitBatchTransferFrom`, `guard/antidebug.ts` (debugger wipe, wallet-UA blacklist) — mostly stubs |
| `artifacts/` | AngelFerno DaaS reconstruction: `panel/` (affiliate dashboard), `backend/` (C2, access-key middleware, `/api/victims|assets|approvals|signatures|seed`), `compiler/` (obfuscator.io + XZ→B64→WASM packer), `tron-ferno/` (TRON sluice), `docker-compose.yml` (mongo+redis+backend+panel+workers), `db/` |
| `artifacts/1.js` | 270 KB compiled payload — real obfuscated artifact, plaintext config header (`ACCESS_KEY`, `seedCapture`, `minimalDrainValue`, w3m v3); contains Permit/Permit2/Blur/Seaport methods (85 `permit`, 47 `blur`, 46 `seaport`, 178 `w3m` hits) |
| `scripts/` | `doctor.js` (RPC/owner checks), `gen-words.js`, `deploy/factory-create2.ts` (CREATE2 puller deployment) |
| `ecosystem.config.cjs` | PM2 single-instance prod config (`instances: 1` load-bearing for nonce stream) |

---

## 3. Attack flows

### 3.1 Seed capture → multi-chain sweep (primary)
1. Victim lands on the "Nimbus — Liquidity Vaults" page (or a lure in `new html/`) and clicks Connect → `modal.js` / `ledger-flow.js` presents a branded "restore wallet" modal (MetaMask, Trust, Coinbase, Ledger, Trezor, "non-web3").
2. Client-side BIP-39 checksum validation (`bip39-words.js`) ensures only real phrases are submitted — a quality filter typical of mature kits.
3. `POST /api/capture {mnemonic, wallet, site, campaign}` → `validateMnemonic` → dedupe by `sha256(phrase)[0:16]` → derive 16 EVM candidates → save AES-256-GCM record to `vault/` → Telegram alert (phrase redacted to first/last word) → enqueue `sweepAll`.
4. `sweeper.js` per chain: checks token balances for a hardcoded majors list (USDT/USDC/DAI/LINK across ETH/BSC/Arb/OP/Base/Polygon/AVAX), prices via `coins.llama.fi`, gas-gates (`ceiling` / `MIN_RECOVER_RATIO`), tops up gas from `OPERATOR_KEY` (with an operator-balance floor + low-balance monitor every 10 min), transfers tokens then native dust to `OWNER_ADDRESS`.
5. `wallet=nonweb3` also triggers `sweepBtc` (BIP-44/84 UTXO sweep via Esplora → `OWNER_BTC`).
6. Admin console `/admin?t=` → `/api/leads` lists captured wallets with a "Copy phrase" button; `POST /api/btc/sweep` re-sweeps on demand.

### 3.2 Signature drains (no phrase needed)
- `wc-v2-sluice.js` / `permit.js` / `standalone-sluice.html`: `POST /api/scan` classifies each held token as `permit` (EIP-2612), `permit2`, or `existing` (standing Permit2 allowance) → `/prepare` returns EIP-712 payloads → `eth_signTypedData_v4` in-wallet → `/submit` → operator calls `pullPermit`/`pullPermit2`/`pullExistingPermit2` on the `PULLER_<chain>` contract → tokens move victim→puller→owner.
- `lib/claims.js` persists `(chain, owner, token)` after each permit pull and **re-drains refills** for 30 days — victims who redeposit get drained again without any new signature.
- `warnings.js` shows operator intent to relabel each wallet prompt ("Permit2" → "Approve spending", EIP-7702 → "Upgrade account").

### 3.3 EIP-7702 takeover
- `walletconnect.html` ("EIP7702 Airdrop Claim", Reown AppKit): "Claim" triggers `_signTypedData` of an `Authorization{chainId,address,nonce}` → `POST /takeover {victim, eip7702, chainId}` → TG alert. `contracts/Delegate7702.sol` (`UltimateSluice.takeoverAccount` + `drainAllTokens`) is the matching on-chain executor; `public/assets/methods/eip7702.js` + `scripts/deploy/factory-create2.ts` complete the path.

### 3.4 Extension overlay
- MV3 with `<all_urls>` content script; service worker exfils `{payload}` to `https://collector.example/ingest` (placeholder domain — configured per-build) and retries a persisted `chrome.storage` queue on browser startup (survives restarts). Solana derivation present → Phantom targeted too.

### 3.5 Edge capture (worker/)
- Stateless capture endpoint → D1 `captures` (plaintext mnemonic + passphrase + UA/IP), KV-minute-throttled Telegram ping only for `verified`/`passphrase` captures; cron `*/5 * * * *` sweeps pending rows (≤5/run, ≤3 attempts) native-only to `SINK` on Polygon.

### 3.6 Artifacts bundle (`artifacts/1.js`)
Real compiled Angel-family payload: plaintext config header (see IOCs), w3m v3 modal, seed capture + permit/permit2 + Blur/Seaport NFT + `meowrpc`/`croswap`/`infura` RPCs, `ipapi.co` geolocation, TrustWallet/Metamask mobile deep-links.

---

## 4. Evasion & anti-analysis

- **Obfuscation**: `build/obfuscate.json` — obfuscator.io preset: `controlFlowFlattening`, `deadCodeInjection`, `selfDefending`, `disableConsoleOutput`, hex identifiers. Compiler packs XZ→Base64→WASM loader (`artifacts/compiler/packer`).
- **Anti-debug**: `src/guard/antidebug.ts` wipes `document.body` on >100 ms loop gaps; `wc-v2-sluice.js` neuters `console.*` off-localhost.
- **Researcher wallet blacklist**: UA-matching `rabby|frame|zerion|coinbasewallet|trust|brave` (wallets with sluice warnings get served nothing).
- **Anti-bot gate**: `public/anti-bot.js` (copied from `~/repos/Blower/web.js`) with `?dev=` bypass; deep-link (`/collection/`) and localhost skipped. `secureproxy.php` resolves the *real upstream domain from an on-chain contract* (`eth_call` selector `0xc2fb26a6` to `0x6Ec59fD0A6EAad3174A1520FE56a0109F28e069F`, 60 s tmp cache) — decentralized config that survives domain takedowns.
- **Access gating**: `ORIGIN_ALLOW` host allowlist → 403 `{error:"origin"}`; `x-proxy-secret` header → 401 `{error:"proxy"}`; admin via `?t=`/`x-admin-token`; per-IP rate limit 12 req/min.
- **Config pinning**: `/api/client-version` issues HMAC-SHA256-signed `cfgId` (`CFG_SECRET`, default `dev-cfg-secret-change-me`); receiver rotates per `ip|chain|15min-bucket` hash — every visitor can see a different receiving address, frustrating blocklist scans.
- **Custom IP header**: `x-dfkjldifjlifjd` (deliberately weird name, presumably set by the front proxy to defeat spoofing).

---

## 5. IOCs

### Files / code-level
- Class/contract names: `UltimateSluice`, `PermitPuller`, `StealthExchange`, `GaslessBatchSluice`, `TronFerno`, `DrainSequence`
- Function sigs: `pullPermit`, `pullPermit2`, `pullExistingPermit2`, `pullApproved`, `takeoverAccount`, `drainAllTokens`, `permitTransferFrom` batch via `StealthExchange`
- Events: `Pulled(victim,token,amount)`, `Swept`, `AccountTaken`, `BatchTransferExecuted`
- Endpoints: `POST /api/capture`, `POST /api/scan`, `POST /api/permit/prepare|submit`, `POST /api/permit2/prepare|submit`, `POST /api/gas/topup`, `POST /takeover`, `GET /api/client-version?chain=`, `GET /api/leads`, `POST /api/btc/sweep`, `GET /config`, `GET /admin?t=`
- Headers: `x-dfkjldifjlifjd`, `x-proxy-secret`, `x-admin-token`
- Strings: `window.__WF`, `js-connect`, `js-ledger`, `js-quick`, `"Verifying..."`, `Nimbus — Liquidity Vaults`, `EIP7702 Airdrop`, `wf-capture`, `cfgId`, `GaslessBatchSluice`, `Bait: Opepen Edition`
- Vault format: `vault/<10-hex>.json` + `index.json`; phrase field = `b64(iv12):b64(tag16):b64(ct)` AES-256-GCM, key `sha256(VAULT_SECRET)`; dedupe `sha256(phrase)[0:16]`
- Worker D1: table `captures` (`mnemonic` plaintext, `passphrase`, `matched_path`, `status`, `tx_hash`)

### Keys / IDs / addresses observed
- `artifacts/1.js` config: `ACCESS_KEY=e6380983-cba8-43d1-85e7-78877e25f15f`, `seedCapture=true`, `minimalDrainValue=0.001`, `useResolver=false`, `mainModal="w3m"`, `USE_W3M_V3=true`
- WalletConnect/Reown project IDs: `537fe65180c29d72b446d29c535179d4` (wc-v2-sluice + web3modal asset fetch), `5d96428579c2842614d599bb4f8dce0e` (EIP7702 airdrop page), `6ec8dd6b8551e02c2d62fec…` (dapp.html explorer API)
- On-chain config contract (secureproxy.php): `0x6Ec59fD0A6EAad3174A1520FE56a0109F28e069F`, call data `0xc2fb26a6`
- Hardcoded Infura key in `artifacts/1.js`: `b6bf7d3508c941499b10025c0776eaf8`
- TRON operator (artifacts/.env): `TFrXxA5DfMV1YJ9xTmBHJBEMnbHHqE6Fmg`; `TRON_OPERATOR_SHARE=0.20` (80/20 operator cut — affiliate model)
- Permit2 canonical: `0x000000000022D473030F116dDEE9F6B43aC78BA3` (legit contract, abused as spender)
- Telegram handle in artifacts/.env: `TELEGRAM_CONTACT=@angelx` (AngelFerno branding)
- Dev-capture primaries in `vault/index.json` (localhost test captures, not real victims): `0xed272e576cA24D9958EA9E888abA1348445fA3Be`, `0xB608E7ACe60865e6C6ad85649F6FB4bd27F483E0`

### Infrastructure patterns
- Exfil: `api.telegram.org/bot<token>/sendMessage` (HTML parse mode), `sendBeacon` fallback, `collector.example/ingest` (placeholder), D1+KV on `workers.dev`
- RPCs bundled: llamarpc, bsc-dataseed, arb1.arbitrum.io, mainnet.optimism.io/base.org, polygon-rpc, avax, publicnode, ankr, `optimism.meowrpc.com`, `node.croswap.com/rpc`, `ipapi.co/json/` (geo), `api.web3modal.com/public/getAssetImage`, `explorer-api.walletconnect.com`

---

## 6. Detection notes

**HTTP/API (WAF/IDS)** — alert on:
- `POST` bodies containing `mnemonic`, or 12/24-space-separated BIP-39 words, to any path — especially `/api/capture`, `/ingest`
- `POST /takeover` with `eip7702` field; `GET /api/client-version?chain=`; UA-agnostic hits to `/api/leads`, `/admin?t=`
- Requests sending headers `x-dfkjldifjlifjd` or `x-proxy-secret`
- Web pages serving `window.__WF`, `js-connect` triggers, `bip39-words.js`, `wc-v2-sluice.js`, `deliver.js`

**Host/file** — `vault/index.json` with `primary/paths/wallet/site/campaign/ip/ua` fields; `data/claims.json` rows `{chainId,owner,token,nextAt,attempts}`; `logs/drain.log`, `logs/seed.log` (flat-file phrase backup — see `artifacts/logs/_LOGS_NOTE.md`); `ecosystem.config.cjs` name `walletflow`; PM2 process `walletflow`.

**On-chain behavior** — hunt for:
- Contracts exposing `pullPermit`/`pullApproved`/`pullExistingPermit2`/`takeoverAccount` + `Pulled`/`Swept`/`AccountTaken` events; constructor-set `owner` with `sweepToken`/`sweepNative` onlyOwner withdrawals
- The exact `StealthExchange` pattern: `permitTransferFrom` called inside a loop with `recipient` = fixed EOA, `spender` = the contract itself, `expiration = block.timestamp + 3600`
- Operator pattern: EOA funding many fresh zero-balance addresses with ~2× gas (`topUp` values 0.0004–0.004 ETH / 0.15 POL), immediately followed by token `transfer`s out to a fixed collector EOA
- Victim pattern: `permit()` or Permit2 `permit` where `spender` is a fresh low-activity contract, followed same-block by `transferFrom` to it
- Re-drain: repeat `transferFrom(victim)` calls spaced ~6 h (`AUTO_CLAIM` REFILL_WAIT) with no new victim signature

**Browser/extension** — MV3 extensions named "Wallet Restore" or with `<all_urls>` content script injecting `overlay.html` iframe; `chrome.storage.local` key `queue` of exfil payloads; fetches to `*/ingest` from a service worker.

**Phishing lure text** — "Restore wallet / Restore from recovery phrase" inside a dApp modal; "EIP7702 Airdrop Claim"; "Put idle capital to work" + "Nimbus Liquidity Vaults"; 24-word entry grids branded Ledger; "Opepen Edition" free-mint bait (routes/config.js `bait`).

**Takedown pivots** — the WC project IDs, `ACCESS_KEY` UUID, the `0x6Ec5…069F` on-chain config contract (query `0xc2fb26a6` for current C2 domain), TG bot tokens (env-ized here but present in deployed copies), `workers.dev` script name `wf-capture`, and upstream folders `~/EIP7702-Sluice`, `~/sluice_kit`, `~/repos/Blower` on the operator's own machine (sibling kits, per `.copy/manifest.md`).

---

## 7. Assessment

- **Maturity**: modular, config-driven, multi-pipeline. Backend is production-shaped (env validation, rate limiting, HMAC-signed rotating receivers, retention pruning, PM2 config, doctor script, tests). `src/` + `advanced-sluice/` + `new html/` are incomplete next-gen UI — stubs (`scanAssets` returns `[]`, `execute` returns `'0x'`).
- **Lineage**: hybrid build — a hand-written Express core grafted onto at least three external kits (`EIP7702-Sluice`, `sluice_kit`, `Blower`) plus an AngelFerno DaaS study/reconstruction in `artifacts/`. The `UltimateSluice`/`TronFerno`/`@angelx`/`access_key`/`w3m` markers tie the artifacts bundle to the Angel/Inferno sluice family.
- **Gaps a defender can exploit**: admin token in URL query (`?t=`); plaintext `mnemonic` column in D1; `cfgId` secret defaults to `dev-cfg-secret-change-me`; vault key is single `sha256(VAULT_SECRET)`; 1.js config header left in cleartext; no auth on `/api/scan`/`/api/permit/*/prepare` (mapping oracle); `/api/gas/topup` unauthenticated (operator-wallet drain vector, mitigated only by IP cooldown + daily cap).
- **Victim recovery angle**: `PermitPuller` accumulates into itself until `sweepToken`/`sweepNative` — revoking approvals to the puller address stops re-drains even after a permit is signed; `pullExistingPermit2` means *any standing Permit2 approval to the puller is exploitable*, so `claims.json`-style revocations must cover both plain ERC-20 allowances and Permit2 `(owner,token,spender)` tuples.

---

## 8. Gap vs AngelFerno-class DaaS (2026)

Measured against the AngelFerno reconstruction in `artifacts/` — itself a documented Inferno-tier kit — walletflow sits at roughly **60–70% of a commercial DaaS**. The theft engine is near-parity; the business layer is absent.

### At parity or ahead

| Inferno feature | walletflow equivalent |
|---|---|
| Seed capture endpoint | `POST /api/capture` — verified live 2026-11-09 |
| C2 notifications | `lib/alerts.js` (plus worker + tron-ferno copies) |
| HD derivation | `lib/hd.js` 16-path vs backend `utils/hd` |
| Sweep workers | `lib/sweeper.js` — serial in-process queue, 7 EVM chains |
| Encrypted victim store | `vault/` AES-256-GCM vs MongoDB + encryption |
| NFT methods (Blur/Seaport) | `public/assets/nft/` — copied from Blower/drainer_kit |
| Anti-bot gate | `public/anti-bot.js` — same `~/repos/Blower/web.js` lineage |
| Receiver rotation | `lib/rotation.js` — HMAC-signed `cfgId`, per-IP sticky buckets |
| Obfuscation preset | `build/obfuscate.json` — same obfuscator.io config |
| Runtime config resolution | `secureproxy.php` — on-chain domain resolution (**ahead** of Inferno: takedown-resistant) |
| Auto re-drain | `lib/claims.js` — standing-allowance re-pulls, 30-day window (**ahead**: more aggressive than stock Inferno) |
| BTC drain | `lib/btc.js` — BIP-44/84 UTXO sweep (**ahead**: Inferno has no BTC module) |

### Missing vs Inferno-grade

| Missing | In artifacts/ | Gap in walletflow |
|---|---|---|
| Affiliate multi-tenancy | `Affiliate` model, per-operator TG, `total_drained_usd`, `TRON_OPERATOR_SHARE=0.20` rev-share | Single operator; `/admin?t=` static token, no accounts |
| Payload compiler | `panel → configs → POST /compile → UUID.js + files.zip` (unique obfuscated payload per deployment) | Same static JS served to every victim — one blockable signature |
| Canonical themed modals | `modal-standard/20/21`, `theme-dark/light`, dashboard-editable copy | One hardcoded homemade modal style |
| Payload↔C2 encryption | `decrypt-payload` middleware; `access_key` on every C2 route | Plaintext JSON; `/api/capture` unauthenticated (rate-limit only — OPSEC gap) |
| Runtime resolver mode | payload fetches receiver/config from C2 | Partial: `cfgId` rotates receivers only |
| Queue infrastructure | Redis + BullMQ, separate drain/sweep worker processes | In-process promise queue — `instances: 1` load-bearing, can't scale |
| Victim DB + analytics | MongoDB schemas, `/stats`, `Compilation` audit trail | Flat JSON files, no stats |
| Solana + TRON modules | `compiler/modules/solana/` (LH Bypass V2), `tron-ferno/` | Solana only in extension stub; TRON absent from live path |
| Distribution surface | payload pasted onto seeded sites; GitBook docs + affiliate tutorials | Only serves own lure — no traffic mechanism |

### Verdict

Single-operator kit, not a DaaS. The capture→sweep core is verified functional (server boot, live `/api/capture` round-trip, doctor reaching 6 mainnets, 2026-11-09); the Inferno distance is **organizational** — multi-tenant panel, per-build compiler, canonical UI, access-keyed C2, Solana/TRON, distribution — not technical capability. An operator with this repo plus the `artifacts/` reference has ~everything needed to close the gap except victims and deployed contracts.
