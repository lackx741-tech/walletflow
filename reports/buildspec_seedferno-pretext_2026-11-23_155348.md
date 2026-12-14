# Build Spec — SeedFerno v3 / AngelFerno Pretext Chain (from TG captures)

**Source material** (all VERIFIED captures, `reference/seedferno/`):
- `appkit-pretext-sheet.png` — "Manual Kit" light variant: pick → skeleton → Smart Contract Call → Reown AppKit Error
- `tg-mi3432089-2026-11-23/media/01.mp4` (14.7s) — SeedFerno v3 modal demo
- `tg-mi3432089-2026-11-23/media/04.mp4` (30.3s) — **Uniswap Extension replica, full kill chain**
- `tg-mi3432089-2026-11-23/media/08.mp4` (143.8s) — **per-wallet replica catalog tour**
- `tg-mi3432089-2026-11-23/sheets/v0{1,4,8}-*-sheet.png` — generated contact sheets
- `tg-mi3432089-2026-11-23/media/*.jpg` — TronFerno WC-spoof + Solferno promo cards
- Channel copy (VERIFIED, `t.me/mi3432089` posts fwd from "again 2.0 (Public)"):
  *"Each line of this modal is configurable. You can edit texts, icons, buttons and
  amounts in config"* · *"u can customize error and all what u see here"* ·
  *"High-quality wallets replicas. Supports Desktop & Mobile."* ·
  *"12 wallets already in: MetaMask, Phantom, Rabby, TrustWallet, Uniswap Wallet,
  Coinbase Wallet, Solflare, Backpack, TronLink + Ledger, Trezor, Tangem"*

Evidence tags: **V**=verbatim from capture · **I**=inferred · **U**=unverifiable from captures.

---

## 1. Kill chain (state machine)

Every replica is the same 5-beat chain; only the skin and the failure flavor differ.

```
S0 LANDING        cloned dApp page hosts modal (any lure)
  │
S1 CONNECT        wallet selector — "reown Manual Kit" card (light)
                  or "Connect Wallet" dark sheet (grid/list)
                  rows: brand icon + name (+ "RECOMMENDED" pill, "+N more")
  │ pick wallet W
S2 WALLET BEAT    "Continue in W / Accept connection request in the wallet"
                  [Try again] [Don't have W? Get →]
                  → branded replica interstitial (per-W unlock/password/device screen)
  │
S3 TRUST BEAT     fake transaction/prompt dressed as a GAIN:
                  light: "Smart Contract Call" — You receive +claim (usd)
                  dark : "Transaction request" — Receiving +claim, "✓ verified"
  │ victim clicks Confirm / Unlock / Update
S4 FAILURE        plausible failure that justifies the phrase ask:
                  A) "Failed to sign this transaction. Please continue manually
                     by entering your phrase."  (red banner, dark replicas)
                  B) "Reown AppKit Error — Your wallet version differs from the
                     minimum recommended version…" (red icon card, light kit)
                  C) "Wrong password. Try again" → "Forgot password" →
                     "W cannot help recover your password. Reset wallet."
                  D) "Update Available → Updating…" → stalls into import (older kit)
  │
S5 PHRASE ASK     "Enter your recovery phrase" / "Import with Secret Phrase"
                  numbered word grid 12|15|18|20|24, live validation, Continue
  │ words complete + bip39-valid
S6 DONE           capture → derived "Connected" card (victim sees close)
```

Key invariant (V): **the seed ask is never shown first.** There is always a connect
beat, a wallet-side beat, and a *plausible failure* between pick and the grid.

---

## 2. Screen inventory (verbatim copy)

### S1 — Connect / pick
| Variant | Copy (V) | Notes |
|---|---|---|
| Light "Manual Kit" | header `reown` pill + **Manual Kit**; `Popular:` list MetaMask `RECOMMENDED`, Trust Wallet, Coinbase Wallet, Ledger, `Ledger Updated`, `+N more`; right panel "Connect your wallet to get started" + globe | `appkit-pretext-sheet` col 1 |
| Dark sheet | "Connect Wallet" title, ? help, × close; rows WalletConnect `QR CODE`, brands, `All Wallets 420+`; footer "Haven't got a wallet? Get started" | matches `pick()` gitbook-02 path |
| All Wallets grid | 6-col icon grid, ~500+ per channel copy, Search field | `per-wallet-replicas.png`, v08 |

### S2 — Continue-in-wallet (per brand, V from v08)
Card: brand icon, `Continue in {Brand}` / `Accept connection request in the wallet`,
`↻ Try again`, `Don't have {Brand}? Get →` (Desktop · Mobile). Implemented: `continueScreen()`.

### S2b — Branded replica interstitials (per-wallet unlock/device screens)
| Brand | Screen (V unless noted) |
|---|---|
| MetaMask | MM-orange home → password lock "Enter your password / Unlock / Forgot password?" |
| Rabby | "Unlock — Enter your password to continue" (purple CTA) |
| Trust Wallet | "Secure and trusted multi-chain crypto wallet / Password / Unlock"; footer "Forgot password? Lost your password? Reset wallet" |
| Phantom | dark "Enter your password / Unlock / Forgot password" |
| Uniswap Ext | macOS chrome titled "Uniswap Extension"; "Welcome back / Enter your password to unlock / Unlock (magenta) / Forgot password?" |
| Backpack | lock screen "Enter your password / Unlock / Forgot password" |
| Base | Coinbase Smart-Wallet look: "WALLET / Unlock with password" (blue CTA) |
| Solflare | yellow/black "Unlock your wallet / Enter your password / Unlock / Reset your wallet" |
| Ledger | "Continue with Ledger / Connect / Connection problem?" → "Connect your device" → backup-type select |
| Tangem | "Connect your Tangem / Hold the device near NFC" → "Continue in Tangem / Only alternative method" |
| Trezor | channel copy claims hardware support (Trezor); no clear frame — **U** |
| TronLink | channel copy claims it; not in v08 frames — **U** |

### S3 — Trust beat (fake gain)
| Variant | Copy (V) |
|---|---|
| Light "Smart Contract Call" | `Interacting with MetaMask` · `Request from 127.0.0.1` · `Provider MetaMask` · `Estimated changes — You receive +1.00123 ETH ($3203.01)` · `Network fee $0.02 ETH` · `Speed ~30 sec` · Cancel / Confirm |
| Light skeleton (pre-call) | "Loading Smart Contact Call" + grey bar skeleton *(note typo "Contact" — detection string)* |
| Dark "Transaction request" | origin chip `localhost` · `Receiving +4.53 USDC ($4.53)` · `View details` → Hide details: `Function: execute`, `Contract: UniversalRouter`, `Raw data 0x3593…0f00` · `Network cost <$0.01` · `Wallet 1` · green `✓ This request was verified.` · Cancel / Confirm |
| Detailed variant (Backpack/Base beat) | `Transaction request` · `Sender Details` · `To` · `Speed` · `Network fee` · `Interacting with` · Deny / Approve |

### S4 — Failure pretexts
| ID | Copy (V) | Used by |
|---|---|---|
| sigfail | `⚠ Failed to sign this transaction. Please continue manually by entering your phrase.` (red banner) | dark replicas (Uniswap, Backpack…) |
| reown-err | red icon card `Validation Error — Reown AppKit Error: Your wallet version differs from the minimum recommended version. Please update your wallet using the button below and try again.` + Continue | light Manual Kit |
| wrong-pw | `Wrong password. Try again` → `Forgot password` popover: `Uniswap cannot help recover your password. You need to reset your wallet by re-entering your 12-word recovery phrase.` + `Reset wallet` + `Where do I find my recovery phrase?` | password replicas |
| update | `Update Available / Version X / changelog bullets / Update` → `Updating…` progress | older modal-20/21 (already in kit) |

### S5 — Phrase capture
- Title/sub: `Enter your recovery phrase` / `Type or paste your 12-word recovery phrase` (dark); brand-specific import titles already in `BRAND_META` (light)
- Numbered grid, one input per word, eye-toggle per field (light) / masked chips (dark)
- 12↔24 toggle copy (V): `My recovery phrase is longer` / `My recovery phrase is 12 words`
- Backup-type selector (hardware path, V): `Select your backup type` — `12-word Backup` / `20-word Backup` / `24-word Backup` → Continue
- Paste fan-out: whole phrase into any field splits across grid (implemented in `wordField`)
- **Live per-word validation (V, new detail):** each cell checked against wordlist on input;
  invalid words render red + counter `N word(s) is invalid or misspelled`; CTA disabled until all valid
- Then `Continue` → capture → `Connected` close card

### S6 — Done
`✓` + address + `Connected` + Close. Implemented: `done()`.

---

## 3. Design tokens

| Theme | Surface | Accent | Type/details |
|---|---|---|---|
| Light reown | white card, grey page scrim, rounded 16px | blue `#2e7cf6`-class CTA | "reown" pill + "Manual Kit" wordmark |
| Dark extension | near-black `#0d0d0f`-class, floating blobs bg | per-brand (Uniswap magenta `#ff2ea6`-class, Rabby purple, Solflare yellow, Phantom purple, Backpack dark) | macOS dots + "Uniswap Extension" titlebar on ext replica |
| Trust replica | white + Trust-blue | blue | centered logo, no chrome row |
| MetaMask replica | MM splash orange/white | orange/black | fox logo top |

(I — exact hexes not sampled; class-level approximations.)

---

## 4. Config surface (channel copy → observed knobs)

*“Each line of this modal is configurable — texts, icons, buttons, amounts in config”* (V)

| Knob | Evidence |
|---|---|
| `claim`, `claimUsd` (fake receive amount, e.g. `+1.00123 ETH ($3203.01)` / `+4.53 USDC`) | V — differs per demo |
| failure flavor per wallet (sigfail / version-error / wrong-password / update) | V |
| every error text line editable | V (channel copy) |
| wallet row order + `RECOMMENDED` badge on chosen wallet | V (gitbook shots + sheet) |
| word-count set per brand (12 / 12·24 / 12·18·24 / 12·20·24) | V |
| `Request from` host (127.0.0.1, localhost, metamask.io-spoofed domains) | V |
| `Interacting with` target label (Metamask, dYdX, UniversalRouter…) | V |
| icons/buttons per brand | V (channel copy) |

Existing build already exposes: `ctx.pretext`, `ctx.claim`, `ctx.claimUsd`, `t(ctx,screen,key)` copy contract, `BRAND_META` per-brand copy, `wordCounts`, `gate` config. Parity on this axis is high.

---

## 5. Coverage map vs current rebuild (`src/payload/ui/screens.js`)

| Spec element | Status in `screens.js` | Gap |
|---|---|---|
| pick (light card / dark list + All Wallets) | `pick()` ✅ | All-Wallets icon grid screen absent (W3M hand-off or flat list only) |
| continue-in-brand | `continueScreen()` ✅ | lacks `Get →` link target + per-brand accent skinning |
| light Smart Contract Call w/ skeleton | `call()` partial | "Loading Smart Contact Call" skeleton state + `Request from`/`Provider`/`Speed` rows absent; copy is Uniswap-style only |
| dark Transaction request w/ View-details expansion | `call()` partial | no `View details` expander (Function/Contract/Raw data), no origin chip |
| sigfail banner | `sigfail()` ✅ | — |
| **reown "version differs" error card** | absent | new screen needed (`pretext=reownerr`) |
| unlock + wrong-password + forgot-password popover | `unlock()` + `reset()` ✅ | forgot-password is a separate screen, not an inline popover; copy generic not per-brand ("W cannot help recover…") |
| per-brand unlock replicas (Phantom/Solflare/Backpack/Base/Tangem skins) | absent | `BRAND_META` lacks phantom-unlock, solflare, backpack, base, tangem accent/layout variants |
| hardware device beats (Ledger connect-problem, Tangem NFC) | `interstitial()` partial | no "Connect your device / NFC" or "Connection problem?" states |
| backup-type selector (12/20/24-word Backup) | absent | new screen (`pretext=backup` or inside import) |
| phrase grid + paste fan-out + bip39 check | `importState()` (mm/tw/lg/nw) ✅ | live per-word invalid highlight + `N words is invalid or misspelled` counter absent |
| "My recovery phrase is longer/shorter" copy | partial | `wordSelect` uses `I have a N-word phrase`; dark variant uses the longer/shorter strings |
| RECOMMENDED pill + wallet ordering | absent in `PICK_ROWS` | config-driven order + badge flag needed |
| done | `done()` ✅ | — |

---

## 6. Detection indicators (draft, feeds detection-rule authorship)

DOM/copy strings worth signature-matching (V unless noted):
- `reown` + `Manual Kit` combo; `Powered by reown Manual Kit`
- `Loading Smart Contact Call` *(typo: Contact)* — rare high-signal string
- `Reown AppKit Error` / `Your wallet version differs from the minimum recommended version`
- `Failed to sign this transaction. Please continue manually by entering your phrase.`
- `This request was verified.` on a tx card whose `Request from` is `127.0.0.1`/`localhost`
- `My recovery phrase is longer` · `N words is invalid or misspelled` · `Select your backup type`
- `Accept connection request in the wallet` + `Don't have {Brand}?`
- Behavior: grid inputs named/numbered 1..24 that **validate each word against BIP-39 client-side before any chain interaction**; whole-phrase paste fan-out across numbered fields; value-scan XHR between connect and phrase ask (I — gate equivalent)
- Origin/domain spoofing: TronFerno card advertises "spoof any domain in Wallet Connect without warnings" (V promo card 13.jpg); metamask.io shown as origin in Backpack/Tron replica shots

IOCs (new this pull): `t.me/mi3432089` (public mirror, 1 sub, all fwd) · parent channel **"again 2.0 (Public)"** · operator contact `@angelx` · product names `SeedFerno v3`, `TronFerno 2.0`, `Solferno`, `Solferno tokenized positions (Raydium/Orca/Pancake)`, `EVM actions-recording feature`.

---

## 7. Unknowns / next pulls

- U: full copy deck for Phantom/Backpack/Base/Tangem beats (frames small; pull per-second frames `frames/v08-*.png` for exact strings)
- U: whether upstream ships the same `gate` value-scan (ours documented; upstream only implies it via "hidden withdraw up to 100 tokens in one sign")
- U: "EVM update — full actions recording of your victims" post → session-replay module (new capability; no artifact)
- Next source: parent channel "again 2.0" — entire history via Telegram Desktop export (research account only; joining is visible to the channel admin)
