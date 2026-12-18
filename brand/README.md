# theoryu. brand source

Canonical source: `brand/theoryu.tokens.json` in this repository. The recorded `theoryu-status` revision is provenance only; no external sync exists.

`theoryu.tokens.json` and `theoryu.css` are the hand-edited manifest inputs for `node scripts/sync-brand.mjs`; do not edit the generated copies in `runtime/tokens.json` or `runtime/tokens.js` directly.

Run `node scripts/sync-brand.mjs` after changing the manifest: it validates the four pigments, checks that `colorSemantics` classifies every color role into a coverage tier (canvas / plate / accent / wash / text) with `depth` owning the canvas, validates the `geometry.titlePlate` width/character limits, regenerates CSS (including the `--canvas` / `--on-canvas` / `--accent` aliases) and runtime tokens, and updates the style lock. Then run `npm run relock` and `npm test`. Never hand-edit `brand/theoryu.css`.

Run `python scripts/fetch_brand_fonts.py` to verify the four vendored font files offline: Theoryu Editorial 400/700 in `.brand-fonts/` and Noto Serif CJK SC 2.003 in `brand/fallback-fonts/`.
