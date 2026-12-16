# Typography / Theoryu Editorial

Theoryu Editorial is the primary family, weights 400 and 700. The canonical WOFF2 assets are fetched from the public website and verified against the manifest SHA-256. They remain in the ignored .brand-fonts directory and are not committed.

The website manifest also declares Noto Serif CJK SC in its fallback stack. The Theoryu WOFF2 files are subsets and do not cover every Chinese glyph. MotionKit pins the official Noto Serif CJK SC 2.003 Simplified Chinese Regular and Bold OTFs from notofonts/noto-cjk at an immutable commit, verifies their Git blob IDs, and uses them only for glyphs absent from Theoryu Editorial.

All required glyphs are converted to vector outlines and embedded in the HTML. There is no browser or system-font fallback at runtime. The final HTML includes the SIL Open Font License 1.1 text when fallback glyphs are used. The fallback font files themselves are downloaded to .brand-fonts and are not committed.

Run python scripts/fetch_brand_fonts.py --with-fallback before a full video build. For preview-only work, the default command fetches only the primary website fonts.

Whitespace characters without a cmap entry are represented as advance-only glyphs; they do not trigger font substitution.

Use text, en, small, serifDraw and serifMetrics. Never call native Canvas text APIs. Keep the website scale, line-height and hierarchy.
