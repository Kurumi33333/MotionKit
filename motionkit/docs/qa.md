# QA / 质量验收

| Gate | Pass criteria |
|---|---|
| Brand | Current upstream token revision; four canonical pigments; no independent color literals |
| Typography | Theoryu Editorial outlines; no fallback or missing glyphs |
| Layout | Website type hierarchy, page rhythm, safe area and 4:3 composition |
| Geometry | IQD convex quadrilaterals, distinct shapes, no clone stacks |
| Background | Only split, spectrum, converge, rebuild, ascii-deconstruct and relevant ocean; no retired blueprint/radial |
| ASCII density | ≥27% overall, ≥44% focal, ≥56% densest local window, ≥3.5% connected structure, ≥7 glyphs; sampled motion and deconstruction/reassembly must pass or BLOCK |
| Semantics | Solid glyphs are recognizable and relevant |
| Motion | Website timing/easing; shared objects cross cuts; no needless spring |
| Determinism | Frame A → B → A matches PNG hash; no browser errors |
| Export | ffprobe confirms H.264, 1920×1440, 60fps and expected frame count |

Inspect first/last frames and every chapter boundary at ±0.2s and ±0.6s. Automated samples do not establish perceptual quality. Run npm test, sync the brand before production, and inspect the generated HTML.