# Visual DNA / theoryu.

MotionKit consumes the same brand identity as https://status.theoryu.me. The website is the only source of truth; brand/theoryu.tokens.json is a generated snapshot.

| Layer | Contract |
|---|---|
| Color | Four pigments. `depth` owns the page canvas; cyan-family light blues (`surface`, `pale`, `water`, `ice`, `plate-signal`) are accents only. Tiers and coverage budgets live in `brand/theoryu.tokens.json` → `colorSemantics`. |
| Canvas | 960×720 logical; 1920×1440 production; 4:3; 60fps. |
| Typography | Theoryu Editorial 400/700, outlined from website font assets. |
| Layout | Website editorial scale, page grid and whitespace. |
| Geometry | IQD independent quadrilaterals; each moving layer has four vertices and its own shape. |
| Background | Exactly one of ascii-deconstruct or ocean per work; never mixed or switched mid-loop. |
| ASCII | Dense 192×104 3D glyph field (ASCII 3D / DECK): gather/scatter, dolly, fan; spring-driven spatial channels; low density, off-composition or hard cuts are BLOCK. |
| Icons | Solid semantic glyphs inside reusable IQD badges. |
| Motion | Website rhythm/easing; stepped type exposure; continuous spatial motion. |

Legacy blueprint, radial, split, spectrum, converge and rebuild backgrounds are retired. Do not reintroduce them through project code or aliases. A work commits to one background state from first frame to last; ascii-deconstruct and ocean are alternatives, not a rotation.

Do not author raw color literals or add independent semantic hues. Area follows role, not hue: ultramarine `depth` is the base (≥60% of a page), and light-blue accent roles stay under 10% — selected states, key numbers, badges, rules and hover fills, never a page, chrome, section or card background. Use the generated intent aliases (`--canvas`, `--on-canvas`, `--on-canvas-quiet`, `--line-canvas`, `--accent`, `--accent-soft`, `--accent-fill`) rather than picking raw roles by eye. Background is a composition field selected by the subject, not a looping ornament. Change scale, direction, negative space and focal position between scenes. One focal concept per beat; geometry is structural, not a sticker. No SaaS card stacks, random particles or repeated spring.