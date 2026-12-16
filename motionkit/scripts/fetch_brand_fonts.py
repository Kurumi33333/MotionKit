#!/usr/bin/env python3
"""Fetch exact Theoryu Editorial fonts and an optional pinned CJK fallback."""
import argparse,hashlib,json,urllib.request
from pathlib import Path

ROOT=Path(__file__).resolve().parents[1]
manifest=json.loads((ROOT/"brand/theoryu.tokens.json").read_text(encoding="utf-8"))
target=ROOT/".brand-fonts"
target.mkdir(parents=True,exist_ok=True)
parser=argparse.ArgumentParser()
parser.add_argument("--with-fallback",action="store_true",help="Also fetch the pinned Noto Serif CJK SC fallback for missing glyphs")
args=parser.parse_args()

def fetch_verified(filename,url,validator,label):
    path=target/filename
    if path.is_file():
        cached=path.read_bytes()
        if validator(cached):
            print(f"Verified cached {path.name} · {len(cached):,} bytes")
            return path
    request=urllib.request.Request(url,headers={"User-Agent":"MotionKit font sync/1.5.1"})
    with urllib.request.urlopen(request,timeout=180) as response:
        data=response.read()
    if not validator(data):
        raise SystemExit(f"Integrity check failed for {label}: {url}")
    path.write_bytes(data)
    print(f"Verified {path.name} · {len(data):,} bytes")
    return path

for weight in ("regular","bold"):
    asset=manifest["typography"]["fontAssets"][weight]
    url="https://status.theoryu.me"+asset["url"]
    expected=asset["sha256"]
    fetch_verified(f"theo-editorial-{weight}.woff2",url,lambda data,expected=expected:data.startswith(b"wOF2") and hashlib.sha256(data).hexdigest()==expected,f"Theoryu Editorial {weight}")

if args.with_fallback:
    fallback=json.loads((ROOT/"brand/fallback-fonts.json").read_text(encoding="utf-8"))
    if fallback["family"] not in manifest["typography"].get("fallback",[]):
        raise SystemExit(f"Fallback family {fallback['family']} is not approved by the website typography manifest")
    for weight in ("regular","bold"):
        asset=fallback["assets"][weight]
        url=f"https://raw.githubusercontent.com/notofonts/noto-cjk/{fallback['commit']}/{asset['path']}"
        expected_sha=asset["git_blob_sha1"];expected_size=asset["size_bytes"]
        def valid(data,expected_sha=expected_sha,expected_size=expected_size):
            git_sha=hashlib.sha1(b"blob "+str(len(data)).encode()+b"\0"+data).hexdigest()
            return len(data)==expected_size and git_sha==expected_sha
        fetch_verified(asset["filename"],url,valid,f"{fallback['family']} {weight}")
