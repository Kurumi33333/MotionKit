#!/usr/bin/env python3
"""Build a single-file, self-contained HTML brand preview from the real MotionKit runtime."""
import json
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
template=(ROOT/"preview/template.html").read_text(encoding="utf-8")
package=json.loads((ROOT/"package.json").read_text(encoding="utf-8"))
tokens=json.loads((ROOT/"runtime/tokens.json").read_text(encoding="utf-8"))
brand_css=(ROOT/"brand/theoryu.css").read_text(encoding="utf-8")
runtime_files=["runtime/draw.js","runtime/geometry.js","runtime/icons.js","runtime/ocean.js","runtime/ascii-art.js","runtime/brand-backgrounds.js"]
runtime="\n".join((ROOT/p).read_text(encoding="utf-8") for p in runtime_files)
prelude=("const TOKENS="+json.dumps(tokens,ensure_ascii=False,separators=(",",":"))+";\nconst W=960,H=720,D=30,T=[0,4,8,12,16,20,24,28,30];let c=null;\nconst {ink,paper,blue,aqua,dim,white}=TOKENS.colors;\n")
html=template.replace("<!-- BRAND_CSS -->",brand_css).replace("/* TOKENS_AND_RUNTIME */",prelude+runtime).replace("__THEME_COLOR__",tokens["brand"]["pigments"]["ultramarine"]).replace("__MOTIONKIT_VERSION__",package["version"])
if "/* BRAND_CSS */" in html or "/* TOKENS_AND_RUNTIME */" in html or "__MOTIONKIT_VERSION__" in html:raise SystemExit("Unresolved preview placeholder")
if "</script" in runtime.lower():raise SystemExit("Runtime contains a script-closing sequence")
out=ROOT/"preview/index.html";out.parent.mkdir(parents=True,exist_ok=True);out.write_text(html,encoding="utf-8");print(out)
