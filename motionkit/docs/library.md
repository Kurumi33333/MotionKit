# Runtime Library

All components consume theoryu brand tokens. Import them from runtime; do not recreate them in project code.

| Module | Public API | Responsibility |
|---|---|---|
| geometry.js | drawQuadPlate, QUAD_GEOMETRY | IQD independent four-sided plates |
| typography.js | text, en, small, serifDraw, serifMetrics, steppedCN, steppedEn | Theoryu Editorial vector text |
| icons.js | semantic(kind,x,y,size) | Solid semantic badges, IDs 0–14 |
| brand-backgrounds.js | brandBackground(t,mode,index,waves), brandGrid(), asciiDeconstructField() | Semantic scene background fields |
| ascii-art.js | ASCII_ART.grid(), measure(), audit(), draw() | Dense ASCII composition, animation and density analysis |
| ocean.js | oceanRibbon(t,times,poses) | Optional flowing field; never default |
| components.js | plateCN, arrow, grid, swatches, background, header | Video-level reusable composition |
| grammar.js | compare, flowNodes, spriteFrame, morphPolygon | Reusable explanation patterns |
| governance.js | element, motionkitTrace | Component scope and runtime audit |

Background states: split, spectrum, converge, rebuild, ascii-deconstruct, ocean. Choose based on the concept. Legacy blueprint and radial are removed.

ASCII Deconstruct is a high-density structural field, not an ambient character sprinkle. The runtime draws a recognizable glyph silhouette, adds tactile depth and separates/reassembles its slices. The shared density gate checks coverage, focal density, connected structure, glyph variety and sampled motion.

Semantic glyph IDs: 0 image, 1 banana/generative asset, 2 grid, 3 palette, 4 sequence, 5 focus, 6 search, 7 split, 8 result, 9 merge, 10 transform, 11 spectrum, 12 layers, 13 spatial, 14 output.

Lucide may be used as a semantic search aid only. Final icons are filled glyphs inside IQD plates. New scene components should compose registered geometry, text, background and glyph APIs. A genuinely new capability may be REVIEW; it must not duplicate an existing role.