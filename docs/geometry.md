# IQD — Independent Quadrilateral Deconstruction

**四边形是基础拓扑，不是统一轮廓。** Each independent solid layer has exactly four vertices. The combined silhouette may be more complex. The foreground carries content; the cyan accent is a thin directional insertion; the blue background establishes spatial weight. Each layer must have independent vertices, proportions, orientation and key poses. Merely offsetting, rotating or uniformly resizing a shared plate is not a variant.

## Algorithm
1. Select a curated composition family: editorial (the user-approved three poses), ribbon (long directional accent), or split (asymmetric local accent). The title seed selects the starting family; successive chapter indices cycle families without adjacent repeats.
2. Each layer stores its own clockwise four-vertex poses in a 304×130 design space. Morph matching vertices with quintic ease; use independent phase delays (0, 0.09, 0.17). No spring and no random per-frame geometry. Optional phase quantization creates stepped poses; the surrounding scene remains continuous.
3. Validate each quad: finite points, four strict positive cross products, no degeneracy/self-intersection; validate shape diversity with a similarity-invariant descriptor (normalized edge lengths, successive edge cosines). Compare cyclic/reversed vertex correspondence. The RMS distance threshold of 0.045 is an engineering heuristic, not a proof of aesthetic quality.
4. Map into the requested rectangle. Paint back → accent → face. Compute a conservative horizontal text-safe rectangle inside the convex face using the intersection of spans at 27% and 73% of its height. Keep text inside that region.
5. Preserve hierarchy, visible accent edges and readable negative space. Reject excessive deformation or visually redundant compositions during review.

## API

```js
const family=QUAD_GEOMETRY.choose(JOB.title,chapterIndex);
const phase=S(t,start,end);
const safe=drawQuadPlate(50,220,300,130,{
  variant:family,phase,stagger:true,stepped:false
});
// safe = [left, top, right, bottom]
```

`QUAD_GEOMETRY.frame(family,phase,options)` returns independent role/color/points data. `layout` scales into the specified rectangle. `audit` checks sampled poses. For the discrete look use stepped:true (12 phase intervals across a normalized morph, not automatically 12fps; sample phase from a 12fps clock if desired). Continuous morph is default. The title integration samples age at 12fps and is registered as animation preset `plate_stepped_entrance` in `animation-registry.json`: `PLATE_ENTRANCE` (`runtime/components.js`) holds the single step table — three frames settle monotonically from lower-left (offset, scale, rotation, never overshooting into the English title) while the IQD layers step through their poses, the title is revealed one glyph per frame with a left anchor so glyphs do not move, and exit frames replay the entry frames 1,0 in reverse. The shelf 动效 preview reads the same table. The text integration (`steppedEn` / `steppedCN`, 5 enter poses + 4 exit poses) is registered as `text_stepped_entrance`; both presets share the 12fps `typeFPS` clock.

## Constraints and limits
- Presets are authored, not arbitrary random polygons. New families need a reviewed version and lock update.
- Title plates are width-limited: `brand/theoryu.tokens.json` → `geometry.titlePlate` sets `maxChars: 5` and `maxWidthRatio: 3` (width ≤ height × 3). `drawQuadPlate` throws on a wider plate; `plateCN` clamps its plate width to the ratio and rejects overlong titles; `scripts/gate.cjs` BLOCKs chapters whose `zh` exceeds `maxChars` and literal `drawQuadPlate` widths above the ratio.
- The canonical shape-space audit catches similar copies under translation, rotation, reflection and uniform scale. It is not an affine-invariant classifier, and extreme nonuniform resizing may reduce visible differences. Prefer visually meaningful size/aspect ratios. It is a sampled check, not a mathematical proof between every sample.
- Keep the accepted V12 composition and motion; both profiles now use mandatory serif outlines. geometry-plates calls IQD. General wave backgrounds are not subject to the four-vertex restriction.
- Never use identical foreground copies as depth. A single flat quadrilateral is acceptable when hierarchy calls for restraint.
- Validate with `node scripts/test_geometry.cjs` from the skill directory; review [the sample composition sheet](../references/iqd.svg). It is generated directly from the algorithm, not a screenshot of video.
