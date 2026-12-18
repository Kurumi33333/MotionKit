#!/usr/bin/env python3
# Compatibility entry point: verify vendored fonts, never download.
import hashlib,json
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
m=json.loads((ROOT/'brand/theoryu.tokens.json').read_text())
f=json.loads((ROOT/'brand/fallback-fonts.json').read_text())
for w,a in m['typography']['fontAssets'].items():
 p=ROOT/'.brand-fonts'/('theo-editorial-'+w+'.woff2')
 d=p.read_bytes()
 assert d.startswith(b'wOF2') and hashlib.sha256(d).hexdigest()==a['sha256'],p
for a in f['assets'].values():
 p=ROOT/'brand/fallback-fonts'/a['filename']
 d=p.read_bytes()
 assert len(d)==a['size_bytes'] and hashlib.sha1(b'blob '+str(len(d)).encode()+bytes([0])+d).hexdigest()==a['git_blob_sha1'],p
print('All four vendored fonts verified offline')
