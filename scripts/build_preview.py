#!/usr/bin/env python3
"""Build the repository site (preview/index.html) and picker route (preview/preset-picker.html).

The single generator is scripts/shelf.cjs (auto-collects presets, components, icons,
primitives and brand assets from disk). This wrapper is kept so Cloudflare Pages and CI
can keep calling `python scripts/build_preview.py`.
"""
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.exit(subprocess.call(["node", str(ROOT / "scripts" / "shelf.cjs"), "--build"]))
