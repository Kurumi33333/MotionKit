# QA / 质量验收

| Gate | Pass criteria |
|---|---|
| Brand | Current upstream token revision; four canonical pigments; no independent color literals |
| Typography | Theoryu Editorial outlines; no fallback or missing glyphs |
| Typography gate | `typography.gate`: minimum font 19px, a single text line ≤ 16 chars, ≤ 72 chars and ≤ 10 text runs per frame. `gate.cjs` BLOCKs undersized text, overlong literal lines and overlong chapter EN titles; `render.py` reads the limits from `brand/theoryu.tokens.json` (never from the artifact), requires the built HTML `TOKENS` to equal `runtime/tokens.json`, then traces every `serifDraw` call per frame and fails on any character, run or min-size violation |
| Animation preset gate | `scripts/test_anim_presets.cjs`: `PLATE_ENTRANCE` exists once in the runtime and the shelf demo reads it (no copied step table); `animation-registry.json` spec matches runtime fps/frames/textFrames/exitFrames/delay/variants; entrance steps converge monotonically, exit replays entry frames in reverse, and every frame keeps the plate at least 4px below the English title baseline (113px) inside the header zone; the title reveal is left-anchored on the full title with a still text box and one glyph added per frame. `render.py` also compares the artifact's `PLATE_ENTRANCE` (steps, states, counts, exit indices, variants) and registry spec against `scripts/anim_contract.cjs` |
| Motion curve gate | `scripts/test_anim_curves.cjs`: `springResponse` exists once in `runtime/draw.js` and is loaded by shelf, preview and `limitedSpring`; manifest / runtime tokens / shelf args / rendered `data-spring` agree; the curve starts at 0, rises monotonically when overdamped, stays within bounds, converges to 1 and settles within 0.5s (shelf `durationMs` equals the recomputed settle time and preview timing covers it); reverse equals `1 - f(t)`; `gsapEase` is a known GSAP ease string and rhythm / CSS durations stay positive and rendered. `render.py` samples the artifact's `springResponse` and `limitedSpring` over the contract grid and rejects drift from the runtime source |
| Layout | Website type hierarchy, page rhythm, safe area and 4:3 composition |
| Geometry | IQD convex quadrilaterals, distinct shapes, no clone stacks |
| Title plate | Width ≤ height × 3 (`geometry.titlePlate.maxWidthRatio`) and title text ≤ 5 characters (`maxChars`); overwide literal plates and overlong chapter titles BLOCK |
| Background | Exactly one of ascii-deconstruct or ocean per work, constant across all chapters and cuts; no mixing, no retired blueprint/radial/split/spectrum/converge/rebuild |
| ASCII density | ≥16% overall, ≥25% focal, ≥56% densest local window, ≥3.5% connected structure, ≥3 glyphs; sampled motion and gather/fan silhouette change must pass; plus scene self-check (loop closure, left-biased composition, zoom/dolly/roll/slide, spring ζ, wind-up, 60Hz frame delta) or BLOCK |
| Semantics | Solid glyphs are recognizable and relevant |
| Motion | Website timing/easing; shared objects cross cuts; no needless spring |
| Determinism | Frame A → B → A matches PNG hash; no browser errors |
| Export | ffprobe confirms H.264, 1920×1440, 60fps and expected frame count |
| Coverage | `scripts/test_coverage.cjs`: every runtime function is registered or explicitly whitelisted as internal, every runtime module is bundled, every displayed manifest section maps to a shelf section, and every displayed color/type/rhythm entry is rendered in the generated repository page |

Inspect first/last frames and every chapter boundary at ±0.2s and ±0.6s. Automated samples do not establish perceptual quality. Run npm test, sync the brand before production, and inspect the generated HTML.