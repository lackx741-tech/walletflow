# Detection Pack — SeedFerno / AngelFerno "Manual Kit" (walletflow)

Signatures for detecting this kill chain in the wild — page DOM, JS globals,
verbatim copy, network traffic, file hashes, infrastructure.

Sources: `src/payload/ui/*`, `public/p/<sha>.js` (10 builds), `server.js`/`lib/`
mapping in `reports/specimen-init_walletflow_2026-11-21_093108.md`, captures in
`reference/seedferno/` (t.me/mi3432089, 2026-11-16 + 2026-11-23).
Companion: `reports/detect/seedferno_walletflow.yar` (4 rules).

---

## 1. DOM signatures (page-side)

| Signal | Detail | Source |
|---|---|---|
| Shadow host | `#wf-root` div hosting an open shadowRoot containing the modal | `attach.js:64` (`window.__WFHost('wf-root')`) |
| Scrim | `.wf-scrim` full-viewport overlay inside shadow root | `attach.js`, `modal.css` |
| Class namespace | `.wf-*` — 70+ classes: `wf-card wf-cta wf-rcpt wf-rrow wf-gain wf-ok wf-bad wf-cell wf-grid wf-seg wf-eye wf-pill wf-tiles wf-dtile wf-nw-btn wf-interstitial wf-prog wf-spinner wf-tw-h wf-tw-logo wf-split wf-side` | `public/assets/modal.css` |
| Trigger hooks | `.js-connect` / `[data-wf-open]` elements on the host page | `attach.js` |

## 2. JS global / config signatures

| Signal | Detail | Source |
|---|---|---|
| Config object | `window.__WF = { c2Origin, accessKey, wallets_seed, modal_type, chain, chainId, tokens, gate, seed_gate_usd, pretext, claim, claim_usd, copy, autoOpen, slug|campaign }` | `attach.js:82-99` |
| Runtime globals | `__WF_MODAL_CSS`, `__WF_CTX`, `__WF_ATTACHED`, `__WF_CONNECT_SENT`, `window.W3M` (all-wallets handoff), `window.__WFHost` | `attach.js:13,60,64,99,126` |
| Payload URL | `GET /p/<64-hex-sha256>.js` — filename IS the bundle hash | `public/p/` |

## 3. Verbatim copy (highest-fidelity strings)

| String | Seen | Source |
|---|---|---|
| `Accept connection request in the wallet.` | sheet + demo | `screens.js:381` |
| `Invalid Secret Recovery Phrase` | gitbook | `screens.js:472` |
| `Failed to sign this transaction` | v04 | `sigfail()` |
| `This request was verified.` | v04 | `screens.js:407` |
| `wallet version differs from the minimum recommended version` | sheet (upstream only) | — ABSENT in rebuild |
| `word(s) is invalid or misspelled` | v04 (upstream only) | — ABSENT |
| `My recovery phrase is longer` | v04 (upstream only) | — ABSENT |
| `Smart Contract Call` / `Loading Smart Contact Call` | sheet | — ABSENT |
| `Select your backup type` | v08 (upstream only) | — ABSENT |
| `Wrong password. Try again` | v04 | `unlock()` |
| `reown Manual Kit` | everywhere | `screens.js:57,144` |
| `Update Available` | upstream | `update()` |

Note: strings marked ABSENT are upstream-only — they detect the *real* kit, not
this rebuild, and are the better wild-fire indicators.

## 4. Network signatures

| # | Indicator | Detail |
|---|---|---|
| N1 | `GET /p/[0-9a-f]{64}\.js` | payload delivery, filename = sha256 of bundle |
| N2 | `GET /api/client-version?chain=\d+` | config fetch → `{cfgId, receiver, spender, tokens[], nfts[], gate, bait, accessKey}` |
| N3 | `POST /api/connect` | funnel telemetry `{wallet, site, chain}` w/ `x-access-key` |
| N4 | `POST /api/beacon` | `{event: page_view\|modal_open\|connect_attempt, site, chain, slug}` |
| N5 | **`POST /api/capture` — `{mnemonic, wallet, cfgId?}`** | **seed exfil — near-zero-FP: a page POSTing a BIP39-shaped word list is a drainer** |
| N6 | `x-access-key: <uuid>` header | C2 auth on all /api/* POSTs |
| N7 | `POST /api/{scan,permit/prepare,permit2/prepare,approved/submit,nft/submit,gas/topup}` | puller API surface |
| N8 | `GET /admin?t=` | operator console |

Beacon ordering signature: `page_view` → `modal_open` → `connect_attempt` →
`/api/capture`. On proxy logs this sequence is the fingerprint.

## 5. Behavioral signature (kill chain)

`pick → continue|update→updating→gate | call→sigfail | unlock→reset → import → busy → done`

Detection heuristics for a browser-side monitor / extension:
- Modal asks for a 12/18/24-word phrase **after** a connection or fake-tx beat,
  never before — legit wallets never request a seed phrase inside a dApp page.
- `bip39Valid` = shape-only check (≥12 non-empty words) — real wallets do
  checksum validation; a kit accepts `abandon ×12`.
- Wrong-password input **always** errors; only "Forgot password" advances.
- Value-gate: silent provider/RPC scan before the phrase ask (`gateUsd ≥ 25`).

## 6. File IOCs

**Published payload builds** (`public/p/`, filename = sha256 of content):

```
104bbdc8c4fd53b5d6e713e545ef631cf9cc8f05fbdec86e4389043043f88784
2139b0d34a0d476e68a6c722aebdb851ddf054da617802317cbdddcfe5e15acf
445b2138e882fca65018c863bd62311bd3dc4f244d2d9e6b0472973660eb330a
4894410fa9ae6933d547cd524cfaa543da6d43f5587614572c597a55c81d06b5
8981db105b6e272059e20e7ec838b0d57359058e518b8d3f2d61c031e7fa6a36
9dec4054a8bd6b0ba6505d3cd97705d759067f33a54b204dd4cfab72245c5dd6
c254e44a6a70728ec28b148c3285f791d349bd43b7102bf1a3bc9cbc7febb4d2
c4eaa2b6ea779c099d2d29b83a75936cd658e018eba282b1181090b85b81e512
e1b74d4de2eb7311d6b7f98aa5ece023d229c4530bb50c0ce6b6c433bf207fda
e9d5dd3c9e427f009109b7d9738c954418f0b2e67878219825ad308c81762dc0
```

**Captured media** (`reference/seedferno/tg-mi3432089-2026-11-23/`):
`01.mp4 fa04740c…` · `04.mp4 3f5abe81…` · `08.mp4 8ee97af4…` (+3 sheet PNGs — full hashes in buildspec JSON)

## 7. Infrastructure IOCs

| IOC | Value | Conf |
|---|---|---|
| Operator channel | `t.me/mi3432089` ("nbvcv") | VERIFIED |
| Parent channel | "again 2.0 (Public)" | VERIFIED (forward source) |
| Contact handle | `@angelx` | VERIFIED |
| Upstream access key | `e6380983-cba8-43d1-85e7-78877e25f15f` | VERIFIED (`artifacts/1.js`) |
| Lure fronts | Tower DEX, LILPEPE (`<w3m-modal>` captures) | VERIFIED |

## 8. Server-side / on-chain signatures

- `/api/client-version` response carries `cfgId` + CREATE2-predicted `spender`.
- Puller contract methods: `pullPermit`, `pullPermit2`, `pullApprovedBatch`,
  `pullApprovedAll721/1155` (see contracts/ + lib/).
- `POST /api/gas/topup` — operator funds victim gas (10-min cooldown, 50/day cap).
- Vault: `vault/<id>.json` AES-256-GCM (key = sha256(VAULT_SECRET)).
- CF-worker variant: `POST /|/ingest|/api/capture` → D1.

## 9. Quick-hunt commands

```bash
# files on disk / bundle archives
yara -r reports/detect/seedferno_walletflow.yar <dir>
# hosted pages (source grep)
rg -l 'reown Manual Kit|__WFHost|wf-scrim|seed_gate_usd'
# proxy/pcap text export
rg 'POST /api/(capture|beacon|connect)|x-access-key|/p/[0-9a-f]{64}\.js'
# page console probe (read-only)
[...document.querySelectorAll('div')].filter(d=>d.id==='wf-root'&&d.shadowRoot)
```

## 10. False-positive notes

- `.wf-*` classes and `/api/capture` alone are weak — require co-occurrence
  (see YARA conditions: ≥2 globals + ≥2 classes, or kit string + endpoint).
- N5 (mnemonic POST) and the beacon sequence are near-zero-FP; alert on those.
- `window.W3M`/`reown` strings exist in legit AppKit — only suspicious when
  combined with seed-grid or `/api/capture` traffic.
