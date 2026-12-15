# Visual DNA / 视觉规范

Derived from the approved V12 HTML; not official Persona tokens.

| Layer | Contract |
|---|---|
| Canvas | 960×720 logical; 1920×1440 production; 4:3; 60fps |
| Palette | Deep navy stage, layered ocean blues, cyan accent, paper foreground; exact values in runtime/tokens.json |
| Typography | Noto Serif CJK SC for ALL CN/EN text; Regular 400 and Bold 700 vector outlines; EN display uses italic shear |
| Layout | 48px safe margin; EN baseline 113, CN 159; main content normally y=190..666; footer y=677 |
| Geometry | Independent four-vertex layers, distinct proportions and orientations, sharp edges, high contrast, no rounded cards |
| Motion | Quintic ease for large moves, quartic out for entries; authored paths, purposeful local spring only |

## Composition
Ocean planes are a continuous layered ribbon. Use distinct positions, rotations, widths and amplitudes for chapters, not repeated tiny wiggles. Reuse DEFAULT_WAVE_POSES first. The pose vector is [x,y,angleDegrees,amplitude,span,spread,crestReserved]. Angles are unwrapped; the last field is reserved. Transitions begin 1.05s before each boundary and last 1.95s. Preserve readability.

## Typography
Build-time vector outlines are mandatory; see [typography](typography.md). No native browser text fallback. Five enter poses and four exit poses at 12fps. Use stepped cuts, shear, offsets and cyan accent. Chinese glyphs reveal in steps. Do not apply stepped animation to all moving objects. For geometry-plates, use independently authored foreground, accent and background quadrilaterals with dark serif text. See [IQD](geometry.md); no same-shape offsets.

## Motion direction
Maintain visual focus, anticipation, staging, meaningful overlap and readable holds. A continuous position is not necessarily continuous velocity: use a single path spanning cuts rather than independently eased segments for carry-through. Color blocks create composition; transitions explain the relationship between ideas.

## Editorial
One main concept per scene. Show evidence, not decoration. Use a short Chinese explanation if a visual alone cannot convey the idea. Use real assets and disclose illustrative simulations. No fonts or third-party music distributed.
