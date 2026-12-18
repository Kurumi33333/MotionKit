// Geometry extension: explicitly opt-in. The approved V12 header remains the default.
// IQD is the default geometric plate renderer; all visible layers have independent vertices.
function angularPlate(x,y,w,h,{fill=paper,accent=aqua,cut=18,offset=5,progress=1,variant='editorial'}={}){
 const p=clamp(progress);if(!p)return;
 const f=QUAD_GEOMETRY.layout(variant,p,x,y,w,h);
 if(fill!==accent)for(const layer of f.layers.filter(l=>l.role!=='face'))poly(layer.points,layer.role==='back'?blue:accent);
 poly(f.layers.find(l=>l.role==='face').points,fill);
}
// Stepped title-plate entrance on the 12fps type clock: [dx, dy, scale, rotationDeg]
// around the plate centre. One shared table drives the runtime header and the shelf preset demo;
// the three frames settle monotonically from lower-left without overshooting into the title,
// and exit frames replay the entry frames (1,0) in reverse.
const PLATE_ENTRANCE={
 fps:TOKENS.motion.typeFPS,
 frames:3,
 exitFrames:2,
 delay:0,
 variants:Object.keys(QUAD_GEOMETRY.presets),
 steps:[[-18,26,.78,-4],[-7,9,.93,-1.2],[0,0,1,0]],
 state(index){
  const i=Math.max(0,Math.min(this.steps.length-1,Math.floor(index))),s=this.steps[i];
  return {dx:s[0],dy:s[1],scale:s[2],rot:s[3],phase:i/(this.steps.length-1)};
 },
 count(length,index){
  const i=Math.max(0,Math.min(this.frames-1,Math.floor(index)));
  const span=Math.max(1,this.frames-2);
  return Math.min(length,Math.max(1,Math.ceil(length*Math.min(1,i/span))));
 },
 exitIndex(frame){
  return this.frames-2-Math.max(0,Math.min(this.exitFrames-1,Math.floor(frame)));
 }
};
function plateCN(s,x,baseline,size,age,exit=-1){
 const limits=titlePlateLimits();
 if(typeof s!=="string"||Array.from(s).length>limits.maxChars)throw Error("Title plate text exceeds "+limits.maxChars+" chars: "+String(s));
 const n=Math.floor(age*PLATE_ENTRANCE.fps);if(n<0||exit>=PLATE_ENTRANCE.exitFrames/PLATE_ENTRANCE.fps)return;
 c.save();
 const measured=serifMetrics(s,size,700).width,h=76,w=Math.max(120,Math.min((measured+28)*1.5,h*limits.maxWidthRatio));
 const key=JOB.chapters.findIndex(ch=>ch.zh===s),family=QUAD_GEOMETRY.choose(JOB.title||'motionkit',Math.max(0,key));
 const index=exit>=0?PLATE_ENTRANCE.exitIndex(exit*PLATE_ENTRANCE.fps):n,step=PLATE_ENTRANCE.state(index);
 const px=x-15,py=baseline-41,cx=px+w/2,cy=py+h/2;
 c.translate(cx+step.dx*w/300,cy+step.dy*h/76);c.rotate(step.rot*Math.PI/180);c.scale(step.scale,step.scale);c.translate(-cx,-cy);
 drawQuadPlate(px,py,w,h,{variant:family,phase:step.phase,stepped:true});
 const rest=QUAD_GEOMETRY.layout(family,1,px,py,w,h,{stagger:true,stepped:true}).safe;
 const fontSize=Math.min(size,(rest[2]-rest[0]-10)*size/Math.max(1,measured),(rest[3]-rest[1])*1.08);
 const count=PLATE_ENTRANCE.count(s.length,index);
 const left=(rest[0]+rest[2])/2-measured*fontSize/size/2;
 text(s.slice(0,count),left,(rest[1]+rest[3])/2+fontSize*.32,fontSize,ink,700,'left',true);c.restore();
}
function arrow(x,y,X,Y,col=aqua,width=3){line(x,y,X,Y,col,width);const a=Math.atan2(Y-y,X-x);poly([[X,Y],[X-13*Math.cos(a-.52),Y-13*Math.sin(a-.52)],[X-13*Math.cos(a+.52),Y-13*Math.sin(a+.52)]],col)}
function grid(x,y,w,h,nx,ny,col=TOKENS.colors.lineDepth){for(let i=0;i<=nx;i++)line(x+i*w/nx,y,x+i*w/nx,y+h,col,.7);for(let j=0;j<=ny;j++)line(x,y+j*h/ny,x+w,y+j*h/ny,col,.7)}
function pillessTag(s,x,y,{size=19,fill=blue,fg=paper}={}){c.save();const w=serifMetrics(s,size,700).width+34;angularPlate(x,y,w,size+15,{fill,accent:fill,cut:12,offset:0});text(s,x+9,y+size+4,size,fg,700);c.restore()}
function swatches(colors,x,y,w,h,gap=8){colors.forEach((col,i)=>rect(x+i*(w+gap),y,w,h,col))}
function chapterAt(t){return Math.max(0,Math.min(JOB.chapters.length-1,T.findIndex((v,i)=>i<T.length-1&&t>=v&&t<T[i+1])))}
function header(t){const i=chapterAt(t),ch=JOB.chapters[i],age=t-T[i],exit=i===JOB.chapters.length-1?-1:t-(T[i+1]-4/TOKENS.motion.typeFPS);if(exit>=4/TOKENS.motion.typeFPS)return;let g=Math.floor(age*TOKENS.motion.typeFPS);if(g<0)return;
 text(String(i+1).padStart(2,'0'),47,46,19,aqua,800);
 const left=44;const available=710;let size=Math.min(ch.titleSize||65,65*available/Math.max(1,serifMetrics(ch.en,65,700).width));
 steppedEn(ch.en,left,113,size,paper,age,exit);
 if(JOB.style==='geometry-plates')plateCN(ch.zh,50,159,32,age-PLATE_ENTRANCE.delay,exit);else steppedCN(ch.zh,50,159,32,age-.12,exit);
 if(g>=1&&ch.icon!==null&&ch.icon!==undefined){let shift=exit>=0?Math.floor(exit*TOKENS.motion.typeFPS)*13:[0,12,-5,2,0][Math.min(g,4)];let xx=780;semantic(ch.icon,xx+shift,63,51)}
}
function background(t){const mode=brandBackgroundMode(JOB);brandBackground(t,mode,chapterAt(t),JOB.chapters.map(ch=>ch.wave));rect(0,677,W,43,TOKENS.colors.stage);line(48,677,912,677,TOKENS.colors.footerLine,1);line(48,677,48+864*clamp(t/D),677,aqua,2);small(JOB.series||'THEORYU / MOTION',48,705,dim)}
// Continuous object track. A whole track belongs to one persistent visual object, not to pages.
function track(t,keys){if(t<=keys[0].t)return keys[0].v.slice();for(let i=1;i<keys.length;i++){if(t<=keys[i].t){let a=keys[i-1],b=keys[i],u=ease((t-a.t)/(b.t-a.t));return a.v.map((x,k)=>mix(x,b.v[k],u))}}return keys[keys.length-1].v.slice()}
// Cubic Bezier path with explicit control points; no added independent sin offset.
function pathPoint(p0,p1,p2,p3,u){u=clamp(u);let v=1-u;return p0.map((x,k)=>v*v*v*x+3*v*v*u*p1[k]+3*v*u*u*p2[k]+u*u*u*p3[k])}
function limitedSpring(t){const s=TOKENS.motion.spring;return springResponse(Math.max(0,t),s.stiffness,s.damping,s.mass)} // icon/local feedback follows tokens.motion.spring
