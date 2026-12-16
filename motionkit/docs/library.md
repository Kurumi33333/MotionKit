# Runtime Library

All components consume theoryu brand tokens. Import them from runtime; do not recreate them in project code.

| Module | Public API | Responsibility |
|---|---|---|
| geometry.js | drawQuadPlate, QUAD_GEOMETRY | IQD independent four-sided plates |
| typography.js | text, en, small, serifDraw, serifMetrics, steppedCN, steppedEn | Theoryu Editorial vector text |
| icons.js | semantic(name,x,y,size) | Deconstructed semantic glyphs, named keys and legacy IDs |
| brand-backgrounds.js | brandBackground(t,mode,index,waves), brandGrid(), asciiDeconstructField() | Semantic scene background fields |
| ascii-art.js | ASCII_ART.grid(), measure(), audit(), draw() | Dense ASCII composition, animation and density analysis |
| ocean.js | oceanRibbon(t,times,poses) | Optional flowing field; never default |
| components.js | plateCN, arrow, grid, swatches, background, header | Video-level reusable composition |
| grammar.js | compare, flowNodes, spriteFrame, morphPolygon | Reusable explanation patterns |
| governance.js | element, motionkitTrace | Component scope and runtime audit |

Background states: split, spectrum, converge, rebuild, ascii-deconstruct, ocean. Choose based on the concept. Legacy blueprint and radial are removed.

ASCII Deconstruct is a high-density structural field, not an ambient character sprinkle. The runtime draws a recognizable glyph silhouette, adds tactile depth and separates/reassembles its slices. The shared density gate checks coverage, focal density, connected structure, glyph variety and sampled motion.

Semantic icons are registered in [component-registry.json](../component-registry.json). Prefer named keys in chapter `icon` and `semantic(name,x,y,size)`. Numeric IDs 0–14 retain their historical semantic mapping; 1 specifically means Nano Banana. New IDs are appended, never reassigned. Unknown values throw rather than draw an unrelated fallback.

| ID | Key | Meaning |
|---|---|---|
| 0 | image | Image / photograph |
| 1 | nano-banana | Nano Banana tool only |
| 2 | grid | Grid / tiles |
| 3 | palette | Color palette |
| 4 | sequence | Ordered frames / filmstrip |
| 5 | focus | Focus / target |
| 6 | search | Search |
| 7 | split | One input branches into multiple outputs |
| 8 | result | Confirmed result / completion |
| 9 | merge | Multiple inputs converge into one |
| 10 | transform | Change of shape / representation |
| 11 | spectrum | Frequency-bin amplitudes |
| 12 | layers | Stacked visual layers |
| 13 | spatial | Three-dimensional space |
| 14 | output | File export / download |
| 15 | generate | Generic creative generation |
| 16 | decompose | Signal decomposition into component waves |

Select by meaning, not by ornament. If no registered symbol fits, omit it or propose a new semantic key for review. The preview must expose every registered icon; tests verify registry coverage, unique names, legacy aliases, dispatch, and invalid-input rejection.

Lucide may be used as a semantic search aid only. Final icons are standalone deconstructed silhouettes, composed of authored semantic fragments and negative space, with no backing plate. Use the optional fifth argument {surface:'light'} on light surfaces; dark is default. New scene components should compose registered geometry, text, background and glyph APIs. A genuinely new capability may be REVIEW; it must not duplicate an existing role.