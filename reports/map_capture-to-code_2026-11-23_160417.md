# Capture → Code Traceability Map

Every element observed in the SeedFerno v3 / AngelFerno captures, mapped to the
exact code location that implements it — or marked **ABSENT** / **PARTIAL** /
**DIFFERS** with the gap.

**Code root:** `src/payload/ui/screens.js` unless noted (siblings cited as `ui/x.js`, `src/payload/x.js`).
**Evidence:** `s` = `reference/seedferno/appkit-pretext-sheet.png` · `v1/v4/v8` = `tg-mi3432089-2026-11-23/media/0{1,4,8}.mp4` (+ `sheets/`, `frames/`) · `ch` = channel post copy · `gb` = gitbook reference per file comments.

Status: **YES** implemented · **PART** exists but diverges · **DIFF** different design · **NO** absent.

---

## A. Kill-chain beats

| # | Capture element | Ev | Code | Status | Note |
|---|---|---|---|---|---|
| A1 | Cloned dApp hosts modal, trigger opens it | s,v8 | `build/payload-entry.js:90` → `attach()` `ui/attach.js:317` | YES | shadow host + scrim |
| A2 | Connect beat — wallet selector | s,v8,ch | `pick()` `screens.js:199` | YES | two modes below |
| A3 | "Continue in {Brand}" + "Accept connection request in the wallet" + "Try again" + "Don't have {Brand}?" | s,v8 | `continueScreen()` `screens.js:373-388`; state `continue` `states.js:13` | YES | `Desktop · Mobile` instead of `Get →` link |
| A4 | Wallet-side replica (per-brand unlock/password) | v4,v8 | `unlock()` `screens.js:429-449` | PART | single generic skin; no per-brand replica |
| A5 | Fake-gain tx prompt | s,v4,v8 | `call()` `screens.js:391-412` | PART | copy matches dark variant; not light Smart-Contract-Call layout |
| A6 | Plausible failure → phrase justification | s,v4 | `sigfail()` `screens.js:415-427`; `reset()` `:451`; update stall `update/updating :256/:279` | PART | 3 of 4 observed flavors; reown-err missing (E4) |
| A7 | Numbered seed grid | s,v4,v8 | `importState()` `:624` → `mmImport :479` / `twImport :508` / `lgImport :532` / `nwImport :575`; `wordField :159` | YES | 4 layouts |
| A8 | Capture → derived → close card | — | `busy`→`connecting()` `variants/metamask/connecting.js:11` → `done()` `screens.js:649` | YES | POST /api/capture |
| A9 | Value gate before the ask (DaaS pattern) | ch(I) | `gate()` `screens.js:314-349` + `scanValue` `ui/gate.js:229-254` | YES | ours; upstream only implied |
| A10 | "Loading Smart Contact Call" skeleton | s | — | **NO** | no skeleton state in STATES |

## B. Connect / pick details

| # | Capture element | Ev | Code | Status | Note |
|---|---|---|---|---|---|
| B1 | `reown` pill + `Manual Kit` wordmark | s,v8 | `reownBadge()` `screens.js:141-145`; also `interstitial()` `:642` | YES | |
| B2 | `Popular:` brand list w/ icons | s | `PICK_ROWS` `screens.js:193-197` (modal20 dark variant) | DIFF | capture = light `Popular:` + right "Connect your wallet to get started" panel; code dark list = `pick()` `:218-251`, light = single-brand card `:203-215` |
| B3 | `RECOMMENDED` pill on MetaMask | s,gb | — | **NO** | only badge supported: `QR CODE` on WC row `:194` |
| B4 | Per-brand row order configurable | ch,gb | `PICK_ROWS` hardcoded `:193` | NO | not config-driven |
| B5 | `All Wallets 420+` → full icon grid | v8 | `pick()` `:246-249` → `window.W3M.open()` `:224-228` | PART | hands off to external W3M overlay; no own grid screen |
| B6 | `Non-web3 wallets` row (btc/ltc/doge/xrp) | gb | `pick()` `:245` `choose('btc')` → `nwImport` `:575`; `NON_WEB3` `constants.js:4` | YES | id='btc' is a routing token |
| B7 | `Connect Wallet` title + ?/× chrome | gb | `pick()` `:237-241` | YES | |

## C. Wallet-beat / replica screens

| # | Capture element | Ev | Code | Status | Note |
|---|---|---|---|---|---|
| C1 | Brand avatar+name chrome, × close | s,v8 | `chrome()` `screens.js:135-139` | YES | |
| C2 | MetaMask unlock (orange home → password) | v8 | `unlock()` `:429` generic + `BRAND_META.metamask` `:10` | PART | icon/name only; no orange replica skin |
| C3 | Rabby "Unlock — Enter your password to continue" (purple) | v8 | `unlock()` + `BRAND_META.rabby` `:91` | PART | same generic skin |
| C4 | Trust "Secure and trusted multi-chain crypto wallet" + password | v8 | `unlock()` + `BRAND_META.trust` `:28` (`tw` card) | PART | tw card exists; exact replica copy not per-brand |
| C5 | Phantom dark password unlock | v8 | `BRAND_META.phantom` `:67` | PART | |
| C6 | Uniswap Extension replica (macOS chrome "Uniswap Extension", magenta, floating blobs) | v4 | `BRAND_META.uniswap` `:107` + `variants` `variants/index.js:13` | DIFF | no window-chrome/blob skin |
| C7 | Backpack lock | v8 | — | **NO** | `backpack` not in BRAND_META/variants |
| C8 | Base/Coinbase smart-wallet unlock (blue) | v8 | `BRAND_META.coinbase` `:59` | PART | name is "Coinbase Wallet" not "Base" |
| C9 | Solflare yellow/black unlock + "Reset your wallet" | v8 | `BRAND_META.solflare` `:75` | PART | |
| C10 | Ledger "Continue with Ledger / Connect / Connection problem?" | v8 | `interstitial()` `:634-644` ("Connecting to Ledger Kit") | PART | no connection-problem state |
| C11 | "Connect your device" (Ledger) | v8 | — | **NO** | |
| C12 | Tangem "Connect your Tangem / Hold the device near NFC" | v8 | — | **NO** | `tangem` not in BRAND_META/variants |
| C13 | `Wrong password. Try again` → `Forgot password` popover ("Uniswap cannot help recover your password…" + Reset wallet + "Where do I find my recovery phrase?") | v4 | `unlock()` submit `:434-437` + `reset()` `:451-464` | DIFF | reset is a full screen, not inline popover; copy generic (no "{brand} cannot help" line) |
| C14 | Claimed brand coverage | ch "12 wallets" | `BRAND_META` 11 + `variants` 10 | PART | missing: backpack, tangem, tronlink, base-as-"Base" (coinbase exists); channel also claims TronLink/Slush/Suiet/Surf on SUI — out of scope here |

## D. Trust-beat tx cards

| # | Capture element | Ev | Code | Status | Note |
|---|---|---|---|---|---|
| D1 | Light "Smart Contract Call": `Interacting with MetaMask` · `Request from 127.0.0.1` · `Provider MetaMask` · `Estimated changes — You receive +1.00123 ETH ($3203.01)` · `Network fee` · `Speed ~30 sec` · Cancel/Confirm | s | `call()` `screens.js:391-412` | DIFF | code renders `Receiving +claim (usd)` / `Network cost <$0.01` / `Wallet 1` rows; no Interacting/Request-from/Provider/Speed rows |
| D2 | Dark "Transaction request": origin chip `localhost`, `Receiving +4.53 USDC ($4.53)`, `Network cost <$0.01`, `Wallet 1`, `✓ This request was verified.`, Cancel/Confirm (magenta) | v4 | `call()` `:391-412` (`wf-rcpt`/`wf-rrow`/`wf-gain`/`wf-ok`) | YES | verbatim rows match; accent via card class |
| D3 | `View details` expander → `Function: execute` · `Contract: UniversalRouter` · `Raw data 0x3593…0f00` | v4 | — | **NO** | no expander, no fake-calldata fields |
| D4 | `claim`/`claimUsd` config knobs | s,v4,ch | `ctx.claim`/`ctx.claimUsd` `screens.js:394-395` ← `__WF.claim`/`claim_usd` `attach.js:97-98` | YES | defaults `4.53 USDC`/`$4.53` = the captured values |
| D5 | Detailed "Transaction request" (Sender Details · To · Speed · Network fee · Interacting with · Deny/Approve) | v8 | — | **NO** | second tx-card variant absent |

## E. Failure pretexts

| # | Capture element | Ev | Code | Status | Note |
|---|---|---|---|---|---|
| E1 | `⚠ Failed to sign this transaction. Please continue manually by entering your phrase.` (red banner) | v4 | `sigfail()` `screens.js:415-427`; copy keys `sigfail.title/sub/cta` `variants/metamask/index.js:564` | YES | `wf-bad` `!` badge |
| E2 | `Validation Error — Reown AppKit Error: Your wallet version differs from the minimum recommended version…` + Continue | s | — | **NO** | no screen/state; STATES has no reown-err node |
| E3 | `Wrong password. Try again` loop | v4 | `unlock()` submit handler `screens.js:434-437` (`wf-err`) | YES | never advances — guard is `resetClicked` `states.js:17` |
| E4 | `Update Available → Updating…` stall → phrase | gb | `update()` `:256` + `updating()` `:279` + `gate` | YES | default `pretext='update'` `attach.js:96` |

## F. Phrase capture

| # | Capture element | Ev | Code | Status | Note |
|---|---|---|---|---|---|
| F1 | `Enter your recovery phrase` / `Type or paste your 12-word recovery phrase` | v4 | `BRAND_META.importTitle/importSub` (mm `:20-21`, lg `:563`) | PART | lg default sub = `12, 18 or 24-word` variant, not the verbatim line |
| F2 | Numbered 1..12 grid, masked inputs | v4,v8 | `wordField` `screens.js:159-181` (`type=password` mm; `type=text` lg/nw `:543,:584`) | YES | |
| F3 | Whole-phrase paste fans out across cells | v4(I),gb | `wordField` input handler `:166-172` | YES | |
| F4 | Per-field eye toggle | gb | `eyeToggle()` `:147-156` (mm cells only) | PART | lg/nw inputs are plaintext, no toggle |
| F5 | 12↔24 (`My recovery phrase is longer / is 12 words`) | v4 | `wordSelect()` `:183-188` + `BRAND_META.wordCounts` | DIFF | code copy = `I have a N-word phrase`; lg seg = `N words` buttons |
| F6 | Backup-type select (`Select your backup type` — 12/20/24-word Backup) | v8 | — | **NO** | closest: `wordSelect`; 20 not in any wordCounts (constants `WORD_COUNTS` has it but is dead code) |
| F7 | Live per-word validation: bad word → red cell + `N word(s) is invalid or misspelled`; CTA gated | v4 | — | **NO** | `bip39Valid` `bip39.js:1-3` is shape-only (≥12 non-empty); `collectAndAdvance` `:468-477` only whole-phrase error |
| F8 | CTA disabled→enabled styling | v4 | `mmImport :485,:491` / `lgImport :550-552` (grey`#999`→`#111`) / `nwImport` "Missing words→Continue" `:604` | YES | |
| F9 | `Invalid Secret Recovery Phrase` error | gb | `collectAndAdvance` `:472` | YES | |
| F10 | Hardware 12/18/24 seg | gb | `lgImport :534,:564-569` | YES | |

## G. Config / engine machinery behind "everything is configurable"

| # | Capture claim | Ev | Code | Status | Note |
|---|---|---|---|---|---|
| G1 | "Each line of this modal is configurable" | ch | `t()` `text.js:78-81` + `copyFor` `:66-75` + `__WF.copy` `attach.js`→`index.js:13` + `REQUIRED_COPY` `copy.js` + `assertCopy` `assert-copy.js` | YES | per-state per-key override seam |
| G2 | "You can customize error" | ch | copy keys `sigfail.*`, `unlock.*`, `reset.*` | PART | error *copy* yes; error *type* (reown-err) no |
| G3 | Amount in config | ch | `__WF.claim`/`claim_usd` `attach.js:97-98` | YES | |
| G4 | Icons/buttons in config | ch | `brandIcon`/`glyph` `icons.js:142,159` (inline SVG/PNG) + `wf-cta` classes | PART | icon set is compile-time, not runtime config |
| G5 | Pretext chain selectable | ch | `__WF.pretext` `attach.js:96` → `states.js:10-14` | YES | `update`/`call`/`unlock`/other |
| G6 | Per-site campaign/slug | — | `__WF.slug|campaign` → beacon `attach.js:35` | YES | |
| G7 | Access key + cfgId receiver pinning | — | `__WF.accessKey` header `ui/c2.js:11` + `pinFields` `ui/pin.js` → `src/payload/c2.js` | YES | |

## H. Telemetry / exfil observed-or-implied

| # | Element | Ev | Code | Status | Note |
|---|---|---|---|---|---|
| H1 | Hit logging to panel | ch "panel for manage & view your hits" | `/api/connect` `attach.js:17` + `/api/beacon` `:32` (page_view/modal_open/connect_attempt) | YES | |
| H2 | "Actions recording of victims" (EVM update post) | ch | — | **NO** | no session-replay code in ui/ |
| H3 | Phrase POST | — | `connecting()` → `src/payload/c2.js` `/api/capture {mnemonic,wallet,cfgId?}` | YES | |
| H4 | Domain spoof in WC (TronFerno claim) | ch,photo13 | — | **NO** (out of scope: TRON module) | |

## Summary counts

| Status | Count | Items |
|---|---|---|
| YES | 26 | core chain, grid, copy seam, gate, capture |
| PART | 12 | generic unlock skin, tx-card row set, W3M handoff, phrase titles |
| DIFF | 4 | light pick layout, forgot-pw popover→screen, word-count copy, per-icon config |
| **NO** | 9 | skeleton · reown version-err · view-details expander · per-word validation · backup-type select · device/NFC beats · Backpack/Base/Tangem replicas · session-replay · TronLink |

Verbatim upstream strings already in code: `Accept connection request in the wallet.` · `This request was verified.` · `Failed to sign this transaction` · `Update Available` · `Wrong password. Try again.` · `Connect your wallet to continue` — via `variants/metamask/index.js` copy deck + `BRAND_META`.
