# ASCII Deconstruct / 高密度字符解构背景

ASCII 是构图材料，不是终端风贴图，也不是稀疏字符噪声。它必须形成可辨认的主体、轮廓、体积或连续结构，并参与章节叙事。

## Shared implementation

- Runtime: `runtime/ascii-art.js`
- Background adapter: `asciiDeconstructField(t)` / `brandBackground(t, "ascii-deconstruct")`
- Canonical field: 96 × 52 cells, deterministic 12-second seamless cycle.
- Motion: assembled form → horizontal slice separation → reassembly. Glyphs and slices change together; no perpetual rotation.
- Tactile treatment: a shallow shadow extrusion and restrained upper-left highlight are part of the sample implementation. They are not a fixed shape recipe.

Agents may invent the depicted object, silhouette, geometry and neumorphic treatment for a new scene. Preserve the Theoryu pigments, keep the ASCII field structurally dense, and use the existing background API unless a genuinely new capability is declared for review.

## Hard Gate / BLOCK thresholds

The density gate samples nine moments across the full cycle. Every sample must satisfy:

| Metric | Minimum |
|---|---:|
| Overall non-space cell coverage | 27% |
| Focal-region coverage | 44% |
| Densest local window | 56% |
| Largest 8-connected structure | 3.5% of the full grid |
| Distinct glyphs | 7 |
| Character-field change between sampled phases | 5.5% |
| Silhouette change during deconstruction and reassembly | 2.5% |

A sparse field, isolated punctuation, an empty focal area, a disconnected noise carpet, or a static ASCII texture is **BLOCK**, not REVIEW. The gate also has fixtures proving that a sparse field is rejected.

Run:

```bash
node scripts/ascii-density-gate.cjs
node scripts/test_ascii_density.cjs
npm test
```

These checks verify density and sampled motion, not artistic quality. Human review still decides whether the chosen ASCII structure communicates the intended concept and whether its shape/neumorphism feels coherent with the rest of the scene.