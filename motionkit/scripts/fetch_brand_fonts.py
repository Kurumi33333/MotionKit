#!/usr/bin/env python3
"""Fetch exact public Theoryu Editorial fonts; font binaries are not committed."""
import hashlib,json,urllib.request
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
manifest=json.loads((ROOT/"brand/theoryu.tokens.json").read_text(encoding="utf-8"))
target=ROOT/".brand-fonts";target.mkdir(parents=True,exist_ok=True)
for weight in ("regular","bold"):
    asset=manifest["typography"]["fontAssets"][weight];url="https://status.theoryu.me"+asset["url"]
    request=urllib.request.Request(url,headers={"User-Agent":"MotionKit brand font sync/1.0"})
    with urllib.request.urlopen(request,timeout=30) as response:data=response.read()
    if not data.startswith(b"wOF2"):raise SystemExit(f"Invalid WOFF2 response for {url}")
    digest=hashlib.sha256(data).hexdigest()
    if digest!=asset["sha256"]:raise SystemExit(f"Font hash mismatch for {weight}")
    path=target/f"theo-editorial-{weight}.woff2";path.write_bytes(data)
    print(f"Verified {path.name} · {len(data):,} bytes · {digest[:12]}")
