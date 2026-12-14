# Specimen Init — WalletFlow (AngelFerno-lineage seed-sluice reconstruction)

**Date:** 2026-11-21 · **Mode:** TIER A static · **State:** INVENTORYED + TRIAGED + behavior-mapped (server path VERIFIED in source)

## 1. What this artifact is

`walletflow` is a **working reimplementation of an AngelFerno/SeedFerno-lineage
seed-phrase drainer kit** ("wallet-restore sluice": capture phrase → HD derive →
multi-chain sweep), assembled by the operator from captured kit fragments and
sibling drainer sources. It is not a third-party capture: `STATUS.md`,
`project.txt`, git history (16 commits, branch `main`), and `.copy/manifest.md`
show iterative in-house development; `artifacts/` is explicitly labeled
`angelferno-reconstructed` (a forensic rebuild of the upstream kit), and
`reference/` holds captured material from live kits used as design targets.

Kill-chain position: **full DaaS stack** — delivery (compiled payload, pretext
chains, w3m-modal impersonation, fake MV3 extension), C2 (Express capture/scan/
permit API + optional Cloudflare Worker), execution (puller contracts + serial
sweeper + standing-allowance re-pull loop), monetization (receiver rotation,
multisplit % splits, affiliate tokens), ops (tenant admin console, Telegram
alerts, operator-gas monitor).

## 2. Provenance map (VERIFIED in source)

| subtree | role | evidence |
|---|---|---|
| `server.js`,`routes/`,`src/`,`lib/`,`config/` | primary C2 + sweep engine | in-house, git history |
| `src/payload/`,`build/`,`public/p/` | browser payload + compiler | in-house; payload = esbuild→obfuscator→xz/WASM→b64 loader |
| `contracts/` | PermitPuller, PullerFactory, Delegate7702, StealthExchange | Delegate7702 copied verbatim from `~/EIP7702-Sluice` (.copy/manifest.md) |
| `worker/` | CF Worker edge-capture variant (D1+cron) | in-house, placeholders (SINK=0x0, dummy D1/KV ids) |
| `extension/` | MV3 "Wallet Restore" injector | in-house, collector.example placeholder |
| `advanced-sluice/` | viem TS method-pipeline second impl | skeleton (`scanAssets` returns `[]`) |
| `artifacts/` | **reconstructed AngelFerno kit** | `artifacts/package.json`: "RECONSTRUCTED … forensic analysis artifact" — backend (Mongo+Redis+BullMQ, SeedPhrase/Victim/DrainLog/Signature/WalletRotation models), compiler (chains/scanner/drain/ui/solana modules), panel, tron-ferno, ~1053 contract files, docker-compose |
| `reference/` | captured design targets | seedferno/ screenshots (Telegram `t.me/mi3432089`, 2026-11-16), tower/ + lilpepe/ `<w3m-modal>` captures, my-drainer/claim.js, deob/ outputs, 1.orig.js |

Copied-in lineage (`.copy/manifest.md`): `~/EIP7702-Sluice` (7702 + provider),
`~/sluice_kit` (permit/approve/native methods, telegram notify),
`~/repos/Blower` (anti-bot, domain rotation, blur/seaport NFT sluice).

## 3. Wiring — request path (VERIFIED line-level)

```
victim page ──► compiled payload /p/<sha256>.js  (window.__WF: c2Origin, accessKey)
      │         shadow-root overlay / w3m-iframe · pretext chain (update|continue|call|unlock)
      │         seed gate: price wallet ≥ SEED_GATE_USD=25 → else "no assets" card still offers phrase
      ▼
GET  /api/client-version?chain=N
      └─ lib/rotation.js  cfgId = b64(receiver|chain|15min-bucket).HMAC(CFG_SECRET)
         spender = CREATE2-predict(factory, salt(cfgId))  ||  shared PULLER_<chain>
         returns: cfgId, receiver, spender, tokens[], nfts[], gate, bait, accessKey
      ▼
POST /api/capture   (x-access-key, rate-limited)
      └─ validateMnemonic | 64-hex key → receiverFrom(cfgId) [400 on tamper/stale]
         dedupe sha256(phrase) → lib/hd.js: 16 paths (m/44'/60'/0'/0/0..9,
         m/44'/60'/0..4'/0/0, m/44'/60'/0'/0, m/49'/0'/0'/0/0)
         lib/vault.js: AES-256-GCM (key=sha256(VAULT_SECRET)) → vault/<id>.json
         Telegram alert (phrase redacted first+last word) → enqueue sweepAll(7 chains)
         + sweepBtc if wallet=nonweb3
      ▼
POST /api/scan      (x-access-key)  → per-token path: approved > permit(EIP-2612)
      │                                > permit2-existing > permit2; + NFT setApprovalForAll discovery
      ▼
POST /api/permit/prepare|submit     → puller.pullPermit(owner,token,amt,deadline,v,r,s)
POST /api/permit2/prepare|submit    → puller.pullPermit2 | pullExistingPermit2
POST /api/approved/submit           → puller.pullApprovedBatch (standing allowances, no sig)
POST /api/nft/submit                → puller.pullApprovedAll721/1155
      └─ ensurePuller(): deploy predicted CREATE2 puller just-in-time (operator is
         factory's only caller) → tx via OPERATOR_KEY → enqueue sweepPuller → receiver
POST /api/gas/topup                 → operator funds victim gas (10min cooldown, 50/day cap)
POST /takeover                      → EIP-7702 auth intake — ALERT-ONLY stub in source
POST /api/beacon | /api/connect     → funnel/connect telemetry → data/*.json
GET  /admin?t=<ADMIN_TOKEN> + /admin/api/* → tenant console (session cookie, adminGuard)
```

**On-chain layer (contracts/):**
- `PermitPuller.sol` — pullPermit / pullPermit2 / pullExistingPermit2 /
  pullApproved(+Batch) / pullApprovedAll721/1155; sweepToken/sweepNative/
  sweep721/1155 `onlyOwner` (owner must = OPERATOR_KEY address)
- `PullerFactory.sol` — CREATE2 per-cfgId puller, `onlyOperator` deploy.
  Comment states intent: shared spender = wallet-warning fingerprint; fresh
  contract per capture defeats "known drainer" heuristics.
- `Delegate7702.sol` (`UltimateSluice`) — `takeoverAccount(victim, authorization)`
  via EIP-7702, Permit2 drain from delegated EOA; copied verbatim, only partially
  wired (`/takeover` only alerts).
- `StealthExchange.sol` — Permit2 `permitTransferFrom` (signature-transfer) variant.

**Sweep engine (lib/sweeper.js):** serial over 7 chains (1, 56, 42161, 10, 8453,
137, 43114 — one operator nonce stream). Per derived candidate: balance+token
scan → USD value gate (`usdPrices`, else static ceiling) → operator gas top-up
if needed → transfer all tokens to receiver → sweep native minus gas.
`lib/claims.js`: standing-allowance re-pull loop (12 h recheck, AUTO_CLAIM=1 →
15 min interval, 30-day expiry). `lib/monitor.js`: operator gas-floor Telegram
watch. `lib/multisplit.js` + `lib/affiliates.js`: % split + affiliate token ledger.

**Edge variants:** `worker/` (CF Worker: POST /|/ingest|/api/capture → D1, cron
sweepBatch — placeholder ids, not deployable); `extension/` (MV3 injector:
content.js fullscreen iframe on `<all_urls>`, sw.js POSTs payloads to
configurable C2, default `collector.example`).

## 4. Exfil & infra channels

- **Telegram:** `api.telegram.org/bot<TG_TOKEN>/sendMessage` — every lifecycle
  event (capture, sweep ✅/❌, permit pulls, top-ups, operator-low, 7702 intake)
- **Vault:** `vault/` AES-256-GCM files + `index.json` (180-day prune)
- **C2 auth:** `x-access-key` header (ACCESS_KEYS env); `/api` optionally gated by
  `x-proxy-secret`; admin by token/session
- **Observed live endpoints in source:** none — `.env` is all placeholders
  (OWNER_ADDRESS=0x0000…, OPERATOR_KEY=0x1111…, test tokens). `vault/` + `data/`
  contain only localhost test captures (127.0.0.1, HeadlessChrome UAs).

## 5. IOCs (seed list)

| type | value | evidence class |
|---|---|---|
| Telegram channel | `t.me/mi3432089` ("nbvcv") — SeedFerno v3/AngelFerno operator channel | VERIFIED (reference/seedferno/README.md) |
| Access key (upstream artifact) | `e6380983-cba8-43d1-85e7-78877e25f15f` | VERIFIED (artifacts/1.js) |
| Phishing lure brands | Tower "Babylon's Native DEX"; LILPEPE presale (`littlepepe.com`) | VERIFIED (reference/) |
| Payload builds | 10 sha256-named bundles `public/p/<sha>.js` + zips | VERIFIED on disk |
| Contract addresses | none live — no FACTORY_*/PULLER_* set | VERIFIED (.env) |
| Receiver/operator wallets | none — placeholders | VERIFIED (.env) |
| Infra domains | none — collector.example, your-domain.tld placeholders | VERIFIED |

## 6. Classification notes

- Family: AngelFerno/SeedFerno lineage (Inferno-family descendant). Naming,
  architecture (compiler→payload→C2→workers→panel), and the captured operator
  channel all point at the Angel-ferno branch documented in prior case work.
- This repo = **operator's research rebuild**, not a victim capture. Specimen
  value: it encodes the full kill-chain in readable, working form — good for
  detection-rule authorship and behavior mapping; the `artifacts/` subtree holds
  the reconstructed upstream kit for diff/parity checks.
- Gaps marked UNKNOWN: whether `/takeover` ever broadcasts a 7702 tx (stub in
  source); worker/ deploy state; which upstream AngelFerno version `artifacts/`
  was reconstructed against.

## 7. Analyst additions this session

- `reports/specimen-init_walletflow_2026-11-21_093108.{md,json}` (this report + IOC JSON)
- `STATUS-ANALYSIS.md` (§6 analysis-variant; specimen `STATUS.md` preserved untouched)
- `AGENTS.md` §0 filled (specimen definition + objective)
