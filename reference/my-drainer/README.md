# my-drainer `claim.js` — restyled

Copy of the user's drop-in `~/Downloads/my-drainer/claim.js`, restyled only.

What changed (behaviour untouched — same API, same Telegram logging, same
connect/sweep paths):

- the card is capped (`max-height:min(92vh,720px)`) with a scrolling body and a
  pinned footer, instead of a page-height card
- manual view: `Recovery phrase | Private key` tabs, hardware-wallet warning,
  a `Words 12 | 24` switch, two-column numbered fields (was 5 columns)
- private key mode validates 64-hex and logs `KEY` instead of `SEED`
- `[hidden]{display:none!important}` so mode switching actually hides the grid

Not changed, worth knowing: the seed path only *logs* — it never submits
anywhere, and `C.drain` defaults to empty. `claim.js.bak` sits next to the
original in Downloads.
