# Brand System Preview

Open index.html directly, or serve the MotionKit directory:

python scripts/fetch_brand_fonts.py
python -m http.server 4173

Then open http://localhost:4173/preview/index.html.

The page is a single self-contained HTML file. It embeds the real runtime geometry, semantic glyphs, scene backgrounds, canonical token snapshot and font CSS. It does not load a separate UI framework. Regenerate it with python scripts/build_preview.py after changing runtime components or syncing brand tokens.


## Online preview

Production is built from the `main` branch by the linked Cloudflare Pages project. The preview is served from the dedicated `motionkit-brand-preview` Pages project.

Open the deployed preview: https://motionkit-brand-preview.pages.dev/preview/ (Cloudflare Pages; deployment runs automatically from the MotionKit main branch after changes to the preview, runtime, brand tokens, or font build scripts).

The source of truth is `template.html` + the canonical brand token manifest + MotionKit runtime. `index.html` is the generated, reviewable deliverable.


The Cloudflare Pages build fetches the exact Theoryu Editorial WOFF2 files, verifies their SHA-256 hashes, and publishes them beside the preview so the deployed page does not depend on cross-origin font loading.
