# Typography / 全衬线硬约束

V15 solved the Chinese font fallback problem by drawing real glyph outlines instead of relying on a CSS family name. MotionKit 1.2.0 adopts that mechanism for every project.

| Layer | Rule |
|---|---|
| Chinese | Noto Serif CJK SC Regular/Bold, real outlines |
| English and numerals | Same serif family; display titles use a geometric italic shear |
| Measurement | Same glyph advances/bounds as drawing |
| Runtime | Canvas Path2D, no browser font dependency for text |
| Failure | Wrong family, weight, missing glyph → error; no fallback |
| Icons | Emoji is exempt from the text rule |

## Build
Install Noto Serif CJK SC Regular and Bold locally. On systems with fontconfig, the builder resolves the exact SC faces and verifies font metadata. On Windows/macOS or custom installs, provide explicit OTF/TTC paths:

```bash
python scripts/build.py PROJECT --out PROJECT/video.html --serif-regular /path/Regular.otf --serif-bold /path/Bold.otf
```

For TTC collections use --serif-regular-index and --serif-bold-index with the SC face index. The build validates family and weight, extracts only the needed vector glyph paths, and records source font SHA-256 plus face indexes in the HTML. Font binaries are not distributed in the repository. The resulting HTML draws outlines on any supported browser without installing the fonts.

## Authoring
Use text(), en(), serifDraw(), serifMetrics(). Chinese labels, footnotes, numbers and English display titles are all serif. Do not use native Canvas text APIs. Literal CJK, common punctuation, and ASCII are automatically collected; use job.glyphs for additional symbols, accented Latin, other scripts or dynamically generated characters. A missing glyph stops rendering. This is a glyph-by-glyph horizontal typesetter intended for short labels, not complex-script shaping or full paragraph layout.

## Acceptance
Review actual Chinese strokes at native resolution. Font name checks alone are insufficient. Retain the IQD geometry, chapter composition and motion timing. Typography changes are versioned, not per-video overrides.
