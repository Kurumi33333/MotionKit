---
name: motionkit
description: Create consistent motion graphics (MG) educational videos, technical explainers, visual concept demonstrations and workflows with the MotionKit visual identity. Use for HTML animation authoring, scene choreography, reusable geometric typography, semantic icons and deterministic HTML-to-MP4 rendering, regardless of subject domain.
compatibility: Node 18+, npm, Python 3.10+, Playwright Chromium, Pillow, fontTools, FFmpeg and ffprobe; Noto Serif CJK SC Regular/Bold installed or supplied at build time.
metadata:
  version: "1.3.0"
  author: "theo"
---
# MotionKit

## Contract
Use this skill as an executable production system, not a generic style prompt. The visual identity is inspired by P3 Reload and extracted from the approved V12 workflow; it is not an official game design system. Read [style](docs/style.md), [library](docs/library.md), and [QA](docs/qa.md). Inspect [the IQD reference](references/iqd.svg) and [reference guide](references/README.md), then build the generic example before authoring new content. Use the existing runtime. Do not reinvent tokens, typography, geometry, icons or motion primitives per video.

## START HERE — mandatory gates
1. Run `npm install` inside motionkit, then `npm test`.
2. Read `component-registry.json` and [governance](docs/governance.md). Copy the three template files (job.json, content.js, component-plan.json). Use geometry-plates.
3. Before writing content.js, run `node scripts/gate.cjs plan PROJECT`. BLOCK means fix; REVIEW means genuinely new capability, allowed for project-local prototype, not approved library component.
4. Every drawing element uses `element('id',()=>{...})` with a declared plan ID. Existing roles MUST reuse their API inside that callback. A new role may use low-level primitives, but must reuse all applicable registered dependencies. Never rename a known role to escape the gate.
5. Run `node scripts/gate.cjs code PROJECT`; build.py also runs it automatically. Render check emits .gate.json proving sampled execution. A visual review is still required; do not report REVIEW as APPROVED.

## Required workflow
1. **Brief and evidence.** Determine audience, one learning outcome, inputs and actual output. Use supplied materials first. Verify factual claims; use genuine assets, or label conceptual illustrations. Missing assets must not be fabricated. Never call an illustration a measured result.
2. **Narrative.** Choose 3–6 meaningful beats, one concept each. Start with the problem or a compelling visual, not a logo. Prefer visual cause/effect over explanations. End on the last useful insight, not a generic result slide. Write storyboard.md with timing, focal object, concept, exact visible labels, relevant icon, wave pose, shared transition and evidence status.
3. **Author.** Copy templates/job.json, templates/component-plan.json and templates/content.js into a separate project directory. Set title, series, style, duration, chapter starts, short EN/CN labels, icons or null, distinct wave poses and local assets. Write drawContent(t), optionally initContent(). Coordinates are 960×720. Reuse runtime APIs; do not mutate runtime or style-lock.json to fit a topic.
4. **Choreograph.** Design hold poses before motion. A meaningful visual object must carry across each transition: crop → grid, data → result, shape → component. Use one continuous trajectory across a boundary when velocity must continue. Background waves should rotate, relocate, expand and change composition substantially. No page wipes/fades as primary transitions. Prefer precise ease and authored paths; spring is limited to local meaningful feedback. Use anticipation, staging, overlapping action and readable holds. Typography is deliberately stepped at 12fps; main motion remains 60fps.
5. **Build and review.** From this skill directory run:
   `python scripts/build.py PROJECT --out PROJECT/video.html`
   Then `python scripts/render.py PROJECT/video.html --out PROJECT/video.mp4 --check-only --width 960`.
   Inspect storyboard, first/last frame and transition boundaries at ±0.2 and ±0.6s. Revise content, not locked style. Verify concept clarity, hierarchy, overlap, cropping and source accuracy.
6. **Export only if requested.** Run `python scripts/render.py PROJECT/video.html --out PROJECT/video.mp4`. Default: native 1920×1440, 4:3, 60fps, H.264, yuv420p, faststart. No browser screen recording or upscale. Silent by default; audio must be owned/licensed and verified. Do not claim completion before actual output and ffprobe validation.
7. **Deliver.** Runnable HTML, sources and storyboard; actual MP4 only if requested. Report limitations and asset provenance. Never claim identical style across agents without visual comparison.

## Hard constraints
- All Chinese and English text, including headings, captions and numbers, MUST be outlined using Noto Serif CJK SC Regular/Bold via the build-time typography pipeline. Read [typography](docs/typography.md). Never use system-font fallback, direct Canvas text APIs or sans-serif. Emoji icons are the only exception. Use serifMetrics for layout. Add dynamically generated non-ASCII glyphs to job.glyphs and rebuild; missing glyphs are errors, not fallback.
- Runtime-owned: palette, font hierarchy, geometry, icon conventions, motion primitives, render protocol. Project-owned: facts, narrative, materials, pacing, composed trajectories.
- One focal idea per beat; visuals explain, text guides. Use semantic icons only where relevant; banana is an emoji identifier, not a verified independent official logo.
- Avoid redundant bilingual explanations, generic final slides, SaaS cards, excessive spring, decorative technical jargon, placeholder shots, artificial footage and invented data.
- Use real assets, inspect transparency on light/dark/saturated backgrounds. For pixel assets use nearest-neighbor and integer scaling on closeups. Do not force pixel-specific techniques into unrelated domains.
- Deterministic time t; no state accumulation, unseeded randomness or real-time timers in render logic.
- Do not copy game artwork/music. The public reference is a generic visual study; the original subject-specific V12 film is not bundled.
- v12 is the unchanged baseline; geometry-plates uses the Independent Quadrilateral Deconstruction (IQD) runtime. Read [IQD specification](docs/geometry.md). Every independent geometric base layer must have exactly four vertices and its own shape; no translated/scaled/rotated clone stacks. Prefer authored families and independent morph tracks, not random noise. Use drawQuadPlate / QUAD_GEOMETRY, not ad hoc copied plates. New core components require review and a versioned lock update, not ad hoc changes.

## Output
A playable HTML and its source project. When requested, validated MP4. Prioritize accurate, intuitive visual explanation over ornamental complexity.
