# Reference — SeedFerno v3 / AngelFerno modal pretexts

Captured 2026-11-16 from the operator channel `https://t.me/mi3432089` ("nbvcv",
posts dated 2026-11-16) and from a demo video of the AngelFerno/Inferno lineage.
These are the flows ours is being measured against; they are not ours.

| file | what it shows |
|---|---|
| `appkit-pretext-sheet.png` | Reown AppKit impersonation: Manual Kit connect card → skeleton "Loading Smart Contact Call" → "Smart Contract Call" sheet (Interacting with / Request from 127.0.0.1 / You receive +1.00123 ETH / fee / Cancel-Confirm) → **"Reown AppKit Error — your wallet version differs from the minimum recommended version"** → Continue. |
| `unlock-forgot-seed-flow.png` | Wallet-replica flow: fake Unlock → "Forgot password?" → wrong-password error → **fake verified transaction request** → **"Failed to sign this transaction. Please continue manually by entering your phrase."** → 12-word grid. |
| `per-wallet-replicas.png` | Catalog shot: every wallet has its own "Continue in <Wallet> / Accept connection request in the wallet" card with Try again and Don't have <Wallet>?, plus per-brand unlock/reset/backup-type (20/15/12/24) variants and an All wallets grid. |
| `walletconnect-deeplink.png` | WalletConnect decoy over a cloned site: "WalletConnect → Trust Wallet → Continue in Trust Wallet…" with Deep link / Mobile. |
| `walletconnect-continue-trust.png` | The real Trust Wallet app opens to Unlock — the victim unlocks their genuine wallet before any approval. |

## What it implies for us

The pretext is a **chain**, not a screen:

1. a connecting beat ("Continue in <wallet>", Accept connection request in the wallet)
2. a wallet-side beat that looks like the victim's own app (unlock / password)
3. a **plausible failure** that justifies the seed ask (forgotten password, "failed to
   sign", "wallet version differs")
4. only then the 12-word grid

Our original single "Update available" beat is step 1 at best. The generated pretexts
in `src/payload/ui/screens.js` (`continue`, `unlock`, `reset`, `call`, `sigfail`) follow
this chain and are selected with `pretext` in the payload config; `update` stays the
default.

From the channel posts: "Each line of this modal is configurable. You can edit texts,
icons, buttons and amounts in config", and "u can customize error and all what u see
here" — so the claim amount and the failure copy are config, not code. Ours: `claim`,
`claimUsd`, and the copy contract.

## Capture pull 2026-11-23 — `tg-mi3432089-2026-11-23/`

Public web-preview scrape of `t.me/mi3432089` (SeedFerno/AngelFerno mirror, all posts
forwarded from "again 2.0 (Public)"). 18 media: 3 mp4 demos (14.7s v3 modal, 30.3s
Uniswap-Extension replica chain, 143.8s per-wallet replica tour), 8 channel photos
(TronFerno/Solferno promo cards), 7 dupes/thumbnails. Contact sheets in `sheets/`,
1-per-8s frames of the long demo in `frames/`. Build spec derived from this pull:
`reports/buildspec_seedferno-pretext_2026-11-23_155348.{md,json}`.
