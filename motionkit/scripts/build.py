#!/usr/bin/env python3
import argparse,json,html,math
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
p=argparse.ArgumentParser();p.add_argument('project',type=Path);p.add_argument('--out',type=Path,required=True);a=p.parse_args()
import hashlib
lock=json.loads((ROOT/'style-lock.json').read_text(encoding='utf-8'))
for rel,expected in lock['sha256'].items():
 assert hashlib.sha256((ROOT/rel).read_bytes()).hexdigest()==expected, f'Style lock mismatch: {rel}. Restore the approved library; version changes separately.'
job=json.loads((a.project/'job.json').read_text(encoding='utf-8'));tokens=json.loads((ROOT/'runtime/tokens.json').read_text(encoding='utf-8'));ch=job['chapters'];starts=[x['start'] for x in ch]
assert job['style'] in ('v12','geometry-plates'), 'Unknown style profile'
assert len(ch)>0 and starts[0]==0 and all(math.isfinite(x) for x in starts+[job['duration']]) and all(y>x for x,y in zip(starts,starts[1:]+[job['duration']])), 'Chapter times invalid'
for x in ch:
 assert len(x['wave'])==7 and all(isinstance(v,(int,float)) and math.isfinite(v) for v in x['wave']) and x['wave'][4]>0, 'Invalid wave pose'
 assert 0<len(x['en'])<=42 and 0<len(x['zh'])<=24, 'Title too long'
 assert x.get('icon') in (None,0,1,2,3,4,5,6,7,8), 'Unknown icon'
import base64,mimetypes
assets={}
for name,rel in job.get('assets',{}).items():
 path=(a.project/rel).resolve();assert path.is_relative_to(a.project.resolve()) and path.is_file(),f'Bad asset {rel}'
 typ=mimetypes.guess_type(path.name)[0] or 'application/octet-stream';assets[name]='data:'+typ+';base64,'+base64.b64encode(path.read_bytes()).decode()
def dump(v):return json.dumps(v,ensure_ascii=False).replace('</','<\\/')
parts=['const TOKENS='+dump(tokens)+';','const JOB='+dump(job)+';','const ASSETS='+dump(assets)+';']
for name in ['engine','draw','typography','icons','ocean','geometry','components','grammar']:
 parts.append((ROOT/f'runtime/{name}.js').read_text(encoding='utf-8'))
parts.append((a.project/'content.js').read_text(encoding='utf-8'));parts.append((ROOT/'runtime/boot.js').read_text(encoding='utf-8'))
assert not any('</script' in s.lower() for s in parts), 'Inline script closing tag not allowed'
page='<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>'+html.escape(job['title'])+'</title><style>html,body{margin:0;background:#071326;height:100%;display:grid;place-items:center}canvas{width:min(100vw,133.333vh);height:auto;aspect-ratio:4/3}</style><canvas width="1920" height="1440"></canvas><script>\n'+'\n'.join(parts)+'\n</script></html>'
a.out.parent.mkdir(parents=True,exist_ok=True);a.out.write_text(page,encoding='utf-8');print(a.out)
