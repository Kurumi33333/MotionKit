# Brand System Preview

Open index.html directly, or serve the MotionKit directory:

python scripts/fetch_brand_fonts.py
python -m http.server 4173

Then open http://localhost:4173/preview/index.html.

The page is a single self-contained HTML file. It embeds the real runtime geometry, semantic glyphs, scene backgrounds, canonical token snapshot and font CSS. It does not load a separate UI framework. Regenerate it with python scripts/build_preview.py after changing runtime components or syncing brand tokens.
