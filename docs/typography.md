# Typography / Theoryu Editorial

Theoryu Editorial 400/700 is vendored in .brand-fonts. Full Noto Serif CJK SC 2.003 Regular/Bold is vendored in brand/fallback-fonts under SIL OFL 1.1. The local manifest pins their integrity. Run python scripts/fetch_brand_fonts.py to verify all four files offline.

Build converts required glyphs to vector paths embedded in HTML, using the CJK fonts only when the primary font lacks a glyph. Missing glyphs are errors; no browser or system fallback is allowed for video text. The OFL text is embedded when fallback glyphs are used.

Use text, en, small, serifDraw and serifMetrics, not native Canvas text APIs.
