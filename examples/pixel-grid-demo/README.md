# Pixel Grid Demo

A third subject-matter example for MotionKit 1.23.0. It explains how an image goes from a prompt to a pixel grid: a 12x12 latent grid is filled with noise, denoised into a small sun-over-sea picture, then decoded into a 24x24 pixel grid where every cell is one colour value. It exercises the shared Theoryu typography, stepped title-plate entrance, semantic icons, label-free canvas drawing, the single ocean background state and the full gate / build / render-check loop without changing the library runtime or design tokens.

From the repository root, run `python scripts/fetch_brand_fonts.py` first, then build and check without exporting an MP4:

```bash
python scripts/build.py examples/pixel-grid-demo --out examples/pixel-grid-demo/demo.html
python scripts/render.py examples/pixel-grid-demo/demo.html --out examples/pixel-grid-demo/demo.mp4 --check-only
```

The check writes `demo.gate.json` (runtime trace + per-frame text audit) and `demo.storyboard.jpg`; it does not export an MP4. See `storyboard.md` for the beat sheet, component plan and recorded checks.
