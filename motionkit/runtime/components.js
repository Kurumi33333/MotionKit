// Geometry extension: explicitly opt-in. The approved V12 header remains the default.
// IQD is the default geometric plate renderer; all visible layers have independent vertices.
function angularPlate(x,y,w,h,{fill=paper,accent=aqua,cut=18,offset=5,progress=1,variant='editorial'}={}){
 const p=clamp(progress);if(!p)return;
 const f=QUAD_GEOMETRY.layout(variant,p,x,y,w,h);
 if(fill!==accent)for(const layer of f.layers.filter(l=>l.role!=='face'))poly(layer.points,layer.role==='back'?blue:accent);
 poly(f.layers.find(l=>l.role==='face').points,fill);
}
function plateCN(s,x,baseline,size,age,exit=-1){
 const n=Math.floor(age*TOKENS.motion.typeFPS);if(n<0||exit>=4/TOKENS.motion.typeFPS)return;
 c.save();c.font=`700 ${size}px "${TOKENS.fonts.cnSerif}",serif`;
 const measured=c.measureText(s).width, w=Math.min(875,Math.max(120,(measured+28)*1.5)),h=76;
 const key=JOB.chapters.findIndex(ch=>ch.zh===s),family=QUAD_GEOMETRY.choose(JOB.title||'motionkit',Math.max(0,key));
 const phase=exit>=0?1-clamp(exit*3):clamp(n/5);
 const [l,top,r,bottom]=drawQuadPlate(x-15,baseline-41,w,h,{variant:family,phase,stepped:true});
 const fontSize=Math.min(size,(r-l-10)*size/Math.max(1,measured),(bottom-top)*1.08);
 const count=exit>=0?Math.max(0,Math.ceil(s.length*(1-clamp(exit*3)))):Math.min(s.length,Math.ceil(s.length*(n+1)/4));
 text(s.slice(0,count),(l+r)/2,(top+bottom)/2+fontSize*.32,fontSize,ink,700,'center',true);c.restore();
}
function arrow(x,y,X,Y,col=aqua,width=3){line(x,y,X,Y,col,width);const a=Math.atan2(Y-y,X-x);poly([[X,Y],[X-13*Math.cos(a-.52),Y-13*Math.sin(a-.52)],[X-13*Math.cos(a+.52),Y-13*Math.sin(a+.52)]],col)}
function grid(x,y,w,h,nx,ny,col='#CEEFFF40'){for(let i=0;i<=nx;i++)line(x+i*w/nx,y,x+i*w/nx,y+h,col,.7);for(let j=0;j<=ny;j++)line(x,y+j*h/ny,x+w,y+j*h/ny,col,.7)}
function pillessTag(s,x,y,{size=19,fill=blue,fg=paper}={}){c.save();c.font=`700 ${size}px "${TOKENS.fonts.cnSans}",sans-serif`;const w=c.measureText(s).width+34;angularPlate(x,y,w,size+15,{fill,accent:fill,cut:12,offset:0});text(s,x+9,y+size+4,size,fg,700);c.restore()}
function swatches(colors,x,y,w,h,gap=8){colors.forEach((col,i)=>rect(x+i*(w+gap),y,w,h,col))}
function chapterAt(t){return Math.max(0,Math.min(JOB.chapters.length-1,T.findIndex((v,i)=>i<T.length-1&&t>=v&&t<T[i+1])))}
function header(t){const i=chapterAt(t),ch=JOB.chapters[i],age=t-T[i],exit=i===JOB.chapters.length-1?-1:t-(T[i+1]-4/TOKENS.motion.typeFPS);if(exit>=4/TOKENS.motion.typeFPS)return;let g=Math.floor(age*TOKENS.motion.typeFPS);if(g<0)return;
 text(String(i+1).padStart(2,'0'),47,46,18,aqua,800);
 const left=ch.icon===1?112:44;const available=ch.icon===1?810:710;c.save();c.font='italic 900 65px "DejaVu Sans",sans-serif';let size=Math.min(ch.titleSize||65,65*available/Math.max(1,c.measureText(ch.en).width));c.restore();
 steppedEn(ch.en,left,113,size,paper,age,exit);
 if(JOB.style==='geometry-plates')plateCN(ch.zh,50,159,32,age-.12,exit);else steppedCN(ch.zh,50,159,32,age-.12,exit);
 if(g>=1&&ch.icon!==null&&ch.icon!==undefined){let shift=exit>=0?Math.floor(exit*TOKENS.motion.typeFPS)*13:[0,12,-5,2,0][Math.min(g,4)];let xx=ch.icon===1?46:780;semantic(ch.icon,xx+shift,63,ch.icon===1?54:51)}
}
function background(t){rect(0,0,W,H,TOKENS.colors.stage);oceanRibbon(t,T,JOB.chapters.map(ch=>ch.wave));rect(0,677,W,43,TOKENS.colors.stage);line(48,677,912,677,TOKENS.colors.footerLine,1);line(48,677,48+864*clamp(t/D),677,aqua,2);small(JOB.series||'MOTION STUDY',48,705,dim)}
// Continuous object track. A whole track belongs to one persistent visual object, not to pages.
function track(t,keys){if(t<=keys[0].t)return keys[0].v.slice();for(let i=1;i<keys.length;i++){if(t<=keys[i].t){let a=keys[i-1],b=keys[i],u=ease((t-a.t)/(b.t-a.t));return a.v.map((x,k)=>mix(x,b.v[k],u))}}return keys[keys.length-1].v.slice()}
// Cubic Bezier path with explicit control points; no added independent sin offset.
function pathPoint(p0,p1,p2,p3,u){u=clamp(u);let v=1-u;return p0.map((x,k)=>v*v*v*x+3*v*v*u*p1[k]+3*v*u*u*p2[k]+u*u*u*p3[k])}
function limitedSpring(t){t=Math.max(0,t);return 1-Math.exp(-18*t)*(Math.cos(20*t)+.9*Math.sin(20*t))} // icon/local feedback only
