# Typography / Theoryu Editorial

Canonical family: Theoryu Editorial, weights 400 and 700.

Run python scripts/fetch_brand_fonts.py. It downloads theo-editorial-regular.woff2 and theo-editorial-bold.woff2 from the public website and verifies SHA-256 against the brand manifest. Files stay in the ignored .brand-fonts/ directory and are not redistributed.

Chinese, English, numerals and labels use the same family. Build extracts required glyph outlines and embeds them in HTML. No browser/system-font fallback is allowed in video output. Missing glyphs or wrong weights are build errors.

Use text, en, small, serifDraw and serifMetrics; never call native Canvas text APIs. Keep the website scale, line-height and hierarchy. The preview fallback is not a valid video build fallback.
\nThe manifest's CSS-facing family is Theoryu Editorial. The current canonical WOFF2 assets may report Noto Serif CJK SC in their internal OpenType name table; this is expected. The manifest SHA-256 is authoritative: only the exact downloaded asset is accepted, so this is not a system-font fallback.\n