# QA / 质量验收

| Gate | Pass criteria |
|---|---|
| Evidence | Real vs illustration explicit; no placeholder/fabricated result |
| Style | Compare to reference; locked palette, typography, geometry, profile |
| Composition | One dominant focus, no clipping or collision; meaningful wave pose differences |
| Geometry | Every IQD layer is a valid convex quadrilateral; independent shapes and roles, no clone stacks; run node scripts/test_geometry.cjs and visually review |
| Semantics | Relevant recognizable icons, visual explanation works muted |
| Motion | Shared objects cross cuts, no needless spring, accidental double images or empty flashes |
| Timing | Readable hold poses; no redundant outro; intentional stepped typography |
| Assets | Clean transparency, correct timings, sharp pixel art if applicable, verified vector serif outlines |
| Determinism | Frame A → B → A matches PNG hash; no browser errors |
| Export | ffprobe confirms H.264, native 1920×1440, 60fps and expected frame count |

Review the generated storyboard and inspect ±0.2s and ±0.6s around every chapter boundary, plus first/last frames. Automated samples do not establish full perceptual quality. Pin the browser/font versions for pixel regression. Report reduced-resolution smoke tests as such. A missing font or glyph must fail, never substitute. Review CN titles, captions, small labels and EN text against actual outline renders; see [typography](typography.md).

## Governance gates (mandatory)
Run plan and code gates; build enforces code gate. Render check samples 12Hz and chapter boundaries for scoped execution; inspect `.gate.json`. REVIEW is a permitted project-local new capability, pending semantic/visual review. Read governance.md. No measured 91% claim without blind multi-agent testing.
