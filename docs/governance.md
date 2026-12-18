# Component governance

A known role must use its registered API. A new role is permitted as a project-local prototype (REVIEW), not an error or automatic library approval. New input-field behavior may be implemented with primitives, but its text and plate must reuse the text and title_plate APIs. No duplicate implementation of known capabilities.

## Mandatory ASCII gate

The shared ASCII background is checked on every plan/code Gate run. A field below the density, focal-coverage, connected-structure, glyph-variety or sampled-motion thresholds is BLOCK. Sparse punctuation and disconnected noise are not accepted as an ASCII-art background. See [ASCII Deconstruct](ascii-art.md).

## Typography gate

Text is bounded by `brand/theoryu.tokens.json` → `typography.gate` (`minFontPx`, `maxCharsPerLine`, `maxCharsPerFrame`, `maxTextRunsPerFrame`). `gate.cjs` BLOCKs text calls whose literal font size is below `minFontPx`, literal strings longer than `maxCharsPerLine` and chapter `en` titles longer than `maxCharsPerLine`. `render.py` wraps `serifDraw` on the built page, records every text run of every sampled frame, and fails when a frame drops below `minFontPx` or exceeds the per-frame character / text-run budget; the measured maxima are written to `*.gate.json` under `text_gate`. Keep secondary labels on `small()` (19px) and draw readouts directly on the canvas instead of nesting card panels.

## Commands
```sh
npm install
npm test
node scripts/ascii-density-gate.cjs
node scripts/gate.cjs plan PROJECT
node scripts/gate.cjs code PROJECT
python scripts/build.py PROJECT --out PROJECT/video.html
python scripts/render.py PROJECT/video.html --out PROJECT/video.mp4 --check-only --width 960
```

Plan JSON declares id, role, mode, api for reuse; reason and dependencies for new. Use one literal element(id, inline callback) scope per logical element. Runtime automatically handles the default header/background; no plan entry needed for these automatic elements. Every custom drawing belongs to a scope. Use the registry's exact role names. New roles require human/visual review of semantic overlap and dependencies. Gate checks AST, scope, known role matching, declared dependencies, raw canvas drawing/text, literal hex colors, sampled actual calls, and the shared ASCII density contract. It cannot infer arbitrary visual intent, prove a call painted visible pixels, prevent deliberate obfuscation or detect every undeclared dependency. Do not treat PASS as aesthetic approval. Review code and rendered results. A new component enters the shared library only after explicit approval, test and versioned lock update.