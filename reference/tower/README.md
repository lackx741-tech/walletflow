# Tower — real w3m modal structure

Source: saved page `Tower ｜ Babylon's Native DEX (16_11_2026 05：50：21).html`.
Not ours; extracted for structure.

- `modal.html` — the `<w3m-modal class=open>` element verbatim, including its
  declarative shadow roots (`<template shadowrootmode=open>`) and inline SVGs.
- `preview.html` — that element plus the two stylesheets it renders against:
  the component sheet (style block 9, ~212 KB) and the light token set
  (block 10). Without block 10 the card has no surface; without block 9 the
  layout collapses to raw text.
- `vars.txt` / `defs.txt` — the 94 custom properties the markup reads and the
  92 the page actually defines.

Served copy for reuse: `public/assets/w3m-structure.html`.

Regenerate: the extraction is `reference/tower/modal.html` sliced by balanced
`<w3m-modal>` tags — re-run against another saved page to get that page's modal.

What it does **not** include: the w3m runtime. Rows are inert; our overlay
(`public/assets/w3m-overlay.js`) is the interactive one.
