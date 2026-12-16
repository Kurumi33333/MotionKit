#!/usr/bin/env python3
"""Offline frame rendering. Requires Python 3.10+, playwright, Chromium, FFmpeg/ffprobe, installed fonts."""
import argparse,base64,hashlib,io,json,math,shutil,subprocess,sys
from pathlib import Path
from playwright.sync_api import sync_playwright
from PIL import Image,ImageDraw
p=argparse.ArgumentParser();p.add_argument('html',type=Path);p.add_argument('--out',type=Path,required=True);p.add_argument('--width',type=int,default=1920);p.add_argument('--fps',type=int,default=60);p.add_argument('--seconds',type=float);p.add_argument('--check-only',action='store_true');p.add_argument('--chromium');a=p.parse_args()
if a.width%8 or a.width<320 or a.fps<=0: p.error('width must be divisible by 8, fps > 0')
w=a.width;h=w*3//4;a.out.parent.mkdir(parents=True,exist_ok=True)
# Text is already outlined at build time. Emoji icons may use platform fonts.
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path=a.chromium or shutil.which('chromium') or shutil.which('google-chrome'),args=['--no-sandbox','--disable-dev-shm-usage'])
 page=browser.new_page(viewport={'width':w,'height':h},device_scale_factor=1);errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 page.set_content(a.html.read_text(encoding='utf-8').replace('<script>','<script>window.NO_PLAY=true;',1));page.evaluate('window.ready');page.evaluate('document.fonts.ready');page.evaluate('([w,h])=>{const c=document.querySelector("canvas");c.width=w;c.height=h}',[w,h]);d=page.evaluate('window.duration');assert d>0
 def frame(t):
  s=page.evaluate('(t)=>{window.renderAtTime(t);return document.querySelector("canvas").toDataURL("image/png").split(",")[1]}',t)
  if errors:raise RuntimeError(errors)
  return base64.b64decode(s)
 ts=[0.0,.15,d*.17,d*.34,d*.5,d*.67,d*.83,d-.03];
 boundaries=page.evaluate('JOB.chapters.map(c=>c.start)');audit_times=sorted(set(ts+[max(0,min(d-.00001,b+dt)) for b in boundaries for dt in [-.6,-.2,0,.2,.6]]+[i/12 for i in range(math.ceil(d*12))]));
 plan=page.evaluate('COMPONENT_PLAN');registry=page.evaluate('COMPONENT_REGISTRY');observed={};
 for t in audit_times:
  events=page.evaluate('(t)=>{window.renderAtTime(t);return window.motionkitTrace()}',t)
  if errors:raise RuntimeError(errors)
  for e in events:observed.setdefault(e['id'],set()).update(e['apis'])
 for e in plan['elements']:
  assert e['id'] in observed,'Never executed: '+e['id']
  if e['mode']=='reuse':assert e['api'] in observed[e['id']],'Missing executed API: '+e['id']
  else:
   for dep in e.get('dependencies',[]):assert observed[e['id']].intersection(registry['components'][registry['aliases'].get(dep,dep)]),'Missing executed dependency: '+e['id']+' '+dep
 a.out.with_suffix('.gate.json').write_text(json.dumps({'status':'PASS_RUNTIME_TRACE','sample_count':len(audit_times),'observed':{k:sorted(v) for k,v in observed.items()},'visual_review_required':True},indent=2),encoding='utf-8');
 f0=frame(ts[3]);frame(ts[-1]);assert hashlib.sha256(f0).digest()==hashlib.sha256(frame(ts[3])).digest(),'Non-deterministic frame'
 board=Image.new('RGB',(1280,1040),'#071326');draw=ImageDraw.Draw(board)
 for i,t in enumerate(ts):
  im=Image.open(io.BytesIO(frame(t))).convert('RGB');im.thumbnail((320,240));x=(i%4)*320;y=(i//4)*260;board.paste(im,(x,y));draw.text((x+6,y+242),f'{t:.2f}s',fill='white')
 board=board.crop((0,0,1280,520));board.save(a.out.with_suffix('.storyboard.jpg'),quality=94)
 if not a.check_only:
  duration=min(d,a.seconds) if a.seconds is not None else d;n=math.ceil(duration*a.fps-1e-8);assert n>0
  cmd=['ffmpeg','-y','-hide_banner','-loglevel','error','-f','image2pipe','-vcodec','png','-framerate',str(a.fps),'-i','pipe:0','-an','-c:v','libx264','-preset','fast','-crf','16','-pix_fmt','yuv420p','-movflags','+faststart',str(a.out)]
  proc=subprocess.Popen(cmd,stdin=subprocess.PIPE)
  try:
   for i in range(n):
    proc.stdin.write(frame(i/a.fps))
    if i%120==0:print(f'{i}/{n}',flush=True)
  finally:
   proc.stdin.close();code=proc.wait()
  if code:raise RuntimeError('FFmpeg failed')
  probe=json.loads(subprocess.check_output(['ffprobe','-v','error','-select_streams','v:0','-show_entries','stream=width,height,avg_frame_rate,nb_frames,codec_name,duration','-of','json',str(a.out)]));s=probe['streams'][0];assert (s['width'],s['height'],s['codec_name'])==(w,h,'h264') and int(s['nb_frames'])==n;print(json.dumps(probe,indent=2))
 browser.close();print('PASS: deterministic frames, no browser errors, storyboard saved')
