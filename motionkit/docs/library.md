# Runtime API / 组件手册

One deterministic Canvas 2D program. Built HTML has no runtime network dependencies. content.js can access c, W, H, D, T, TOKENS, JOB, ASSETS.

| Module | API |
|---|---|
| engine.js | S(t,a,b), ep(t,a,b), load(dataURI) |
| serif.js | serifMetrics(value,size,weight), serifDraw(value,x,y,size,{weight,align,italic}); mandatory outline renderer |
| draw.js | rect, poly, line, circ, alpha, clip, text, en, small, image(im,x,y,w,h,blur=false) |
| typography.js | steppedEn(s,x,y,size,col,age,exit), steppedCN(s,x,y,size,age,exit); exit=-1 for non-exit |
| icons.js | semantic(kind,x,y,size): 0 image, 1 banana, 2 grid, 3 palette, 4 film, 5 light, 6 search, 7 split, 8 check |
| ocean.js | oceanRibbon(t,times,poses), DEFAULT_WAVE_POSES |
| geometry.js | QUAD_GEOMETRY.frame / layout / audit / choose; drawQuadPlate(x,y,w,h,{variant,phase,stagger,stepped,colors}) |
| components.js | angularPlate(x,y,w,h,{fill,accent,cut,offset,progress}), plateCN, arrow, grid, swatches, pillessTag, track, pathPoint, limitedSpring |
| grammar.js | sharedPose, withPose, morphPolygon, revealRect, stagger, compare, flowNodes, spriteFrame |
| boot.js | window.ready, window.duration, window.renderAtTime(t); ?render=1 disables autoplay |

## Scene grammar
- Comparison: matched scales, baseline and evidence; compare or shared crop.
- Transformation: morphPolygon with matching vertices; revealRect, grid, sharedPose.
- Process: flowNodes or persistent object tracks; carry output into the next concept.
- Decomposition: reveal actual layers and show how components relate.
- Sequence: true frames and active indicator; spriteFrame takes [{rect:[x,y,w,h],duration_ms}].
- Causality: deterministic model at t; show response to a changing input, disclose simplifications.
- Spatial: one camera trajectory across chapters, aligned coordinates.
- Quantitative: real values, meaningful units and scale; never invent metrics.

These are composition recipes, not guaranteed automatic layouts. Use only the appropriate ones.

## Project contract
job.json contains title, series, style (v12 or geometry-plates), duration, chapters ordered by start (first 0). Each chapter has en, zh, icon (0..8 or null), wave (7 numbers), optional titleSize. Optional assets map name to a local project-relative file. content.js must define drawContent(t); optional async initContent() loads ASSETS.name. Built HTML embeds asset data. Keep drawContent pure in t except immutable cached resources. Do not redefine runtime names.

track eases to zero velocity at keys; use a single pathPoint or custom continuous trajectory for uninterrupted velocity. limitedSpring is only for small local feedback. spriteFrame preserves source durations. New assets/components belong in reviewed versions, not per-video runtime patches.

## Independent quadrilateral geometry
See [IQD](geometry.md). `drawQuadPlate` returns the interior text-safe rectangle `[left,top,right,bottom]`. `geometry-plates` uses it for title plates. `angularPlate` is a compatibility wrapper; `cut`/`offset` no longer define geometry. Use the explicit variant API for new work.

All text helpers now use the same outlined Song-style serif. The legacy serif boolean is ignored. For custom text measurements use serifMetrics; do not invoke Canvas fillText/strokeText/measureText. See [typography](typography.md).
