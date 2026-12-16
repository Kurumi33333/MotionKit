---
name: motionkit
description: Create consistent MG educational videos and technical explainers using the theoryu. brand system, reusable components and deterministic HTML-to-MP4 workflow.
compatibility: Node 18+, npm, Python 3.10+, Playwright Chromium, Pillow, fontTools[woff], FFmpeg and ffprobe; Theoryu Editorial fonts fetched from the public brand source.
metadata:
  version: "1.5.3"
  author: "theo"
---
# MotionKit

## Contract
Use this as an executable production system, not a generic style prompt. The visual authority is the theoryu. website. The website exports the canonical manifest; MotionKit consumes it. Do not create a video-specific color, typography, geometry or motion theme. Read brand-system.md, style.md, library.md, ascii-art.md and qa.md.

## Start here
1. Run npm install and npm test.
2. Run node scripts/sync-brand.mjs. For a local website clone, use --source ../theoryu-status.
3. Run python scripts/fetch_brand_fonts.py --with-fallback. This fetches the exact website fonts plus the pinned, website-approved CJK fallback needed for complete Chinese coverage.
4. Read component-registry.json and docs/governance.md. Copy job.json, component-plan.json and content.js templates.
5. Run node scripts/gate.cjs plan PROJECT before authoring, then node scripts/gate.cjs code PROJECT after authoring.
6. Build and render-check. Inspect the first/last frames and every chapter boundary. Revise project content, not locked brand tokens.

## Production workflow
1. Define audience, one learning outcome, evidence and assets.
2. Choose 3–6 beats, one concept per beat.
3. Declare each visual element in component-plan.json. Existing roles must reuse registered APIs. New capabilities can be REVIEW, but must compose existing dependencies.
4. In job.json, choose a background state per chapter: split, spectrum, converge, rebuild, ascii-deconstruct or ocean. Ocean is only for relevant flow/water concepts. Legacy blueprint and radial are retired and rejected.
5. Use Theoryu Editorial vector text, solid semantic glyphs, IQD geometry and website-derived motion tokens. Use only the four brand pigments.
6. If using ASCII, use ascii-deconstruct as the shared baseline. The field must depict a coherent structure and visibly deconstruct/reassemble; do not make sparse terminal wallpaper. The density Gate is a hard BLOCK.
7. Build with scripts/build.py; run scripts/render.py --check-only. Export MP4 only when requested.

## Hard constraints
- Brand source: theoryu-status public/brand/theoryu.tokens.json. Never hand-edit generated brand tokens or runtime tokens.
- All other colors are derived from cyan, cobalt, ultramarine and frost.
- Theoryu Editorial Regular 400/Bold 700 is the primary outlined font. For glyphs missing from its canonical subset, use the pinned Noto Serif CJK SC 2.003 fallback declared by the website typography stack; convert those glyphs to vector paths too. No browser/system font fallback at runtime.
- No raw Canvas text APIs in project content.
- Final icons are standalone deconstructed semantic glyphs. No conventional pictogram on an IQD plate: the silhouette itself must be formed from independent fragments, cutouts and directional tension. Default dark surface; use {surface:'light'} on light backgrounds. Do not add a decorative backing plate to simulate deconstruction. Use named keys from component-registry.json (e.g. semantic("search",x,y,size)); legacy integer IDs remain supported. Use generate for generic creation and nano-banana only for that named tool. Use decompose for signal decomposition, not layers. Unknown names/IDs are BLOCK; omit the icon when no registered meaning fits. Lucide is a planning aid, not the shipped style.
- Every independently moving solid geometry layer has four vertices and its own shape. No same-shape offset stacks.
- ASCII hard floor: ≥27% overall occupied cells, ≥44% focal coverage, ≥56% densest local window, ≥3.5% largest connected cluster, ≥7 distinct glyphs; sampled motion and silhouette separation/reassembly must pass. Low density is BLOCK.
- Agent may invent scene-specific silhouettes and neumorphic treatment; keep brand pigments and the ASCII density floor. Do not force every ASCII scene into the sample cube.
- Backgrounds are concept-driven, not repeating wave rotations.
- Spring is local feedback only; typography may use stepped exposure while spatial motion remains continuous.
- Do not fake measured data or claim unverified QA.

## Output
A playable HTML, project source and storyboard. MP4 only when requested. Report actual checks and limitations; do not claim a percentage of visual similarity without blind multi-agent testing.