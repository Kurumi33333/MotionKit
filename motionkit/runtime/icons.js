// Solid semantic glyphs; preserve numeric IDs 0–14 for existing projects.
const SEMANTIC_ICON_NAMES=Object.freeze(["image","nano-banana","grid","palette","sequence","focus","search","split","result","merge","transform","spectrum","layers","spatial","output","generate","decompose"]);
function resolveSemanticIcon(kind){
 const id=typeof kind==='string'?SEMANTIC_ICON_NAMES.indexOf(kind):kind;
 if(!Number.isInteger(id)||id<0||id>=SEMANTIC_ICON_NAMES.length)throw Error('Unknown semantic icon: '+String(kind));
 return id;
}
function semantic(kind,x,y,size=53){
 const id=resolveSemanticIcon(kind);
 if(![x,y,size].every(Number.isFinite)||size<=0)throw Error('Invalid semantic icon bounds');
 c.save();
 try{
 c.translate(x,y);c.scale(size/48,size/48);
 const C=TOKENS.colors,fg=C.ink,accent=C.blue,signal=C.aqua,paper=C.paper;
 const variants=['editorial','ribbon','split'];
 drawQuadPlate(0,0,48,48,{variant:variants[id%variants.length],phase:1,stagger:true,stepped:true});
 const p=(pts,color=fg)=>poly(pts,color),r=(x,y,w,h,col=fg)=>rect(x,y,w,h,col);
 const dot=(x,y,rad,col=fg)=>circ(x,y,rad,col);
 const shape=(color,draw)=>{c.fillStyle=color;c.beginPath();draw(c);c.closePath();c.fill()};
 const stroke=(pts,col=fg,w=3)=>{c.beginPath();c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';c.lineJoin='round';pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke()};
 const arrowhead=(x,y,dir,col=fg)=>p(dir==='right'?[[x-7,y-6],[x,y],[x-7,y+6]]:[[x+7,y-6],[x,y],[x+7,y+6]],col);
 const spark=(x,y,rad,col=fg)=>p([[x,y-rad],[x+rad*.25,y-rad*.25],[x+rad,y],[x+rad*.25,y+rad*.25],[x,y+rad],[x-rad*.25,y+rad*.25],[x-rad,y],[x-rad*.25,y-rad*.25]],col);
 switch(SEMANTIC_ICON_NAMES[id]){
 case 'image':
  r(7,10,34,28);r(10,13,28,22,paper);dot(31,19,3,accent);
  p([[10,35],[20,23],[25,29],[30,25],[38,35]],accent);break;
 case 'nano-banana':
  shape(fg,q=>{q.moveTo(11,11);q.bezierCurveTo(13,24,25,32,36,22);q.lineTo(39,17);q.lineTo(42,19);q.bezierCurveTo(40,31,29,40,19,35);q.bezierCurveTo(9,31,6,20,8,12);});
  shape(signal,q=>{q.moveTo(12,17);q.bezierCurveTo(18,31,29,34,37,24);q.bezierCurveTo(29,30,18,26,12,17);});
  p([[8,12],[8,7],[12,6],[14,11]]);break;
 case 'grid':
  for(const [a,b] of [[9,9],[26,9],[9,26],[26,26]])r(a,b,13,13,(a===b?fg:accent));break;
 case 'palette':
  shape(fg,q=>{q.moveTo(39,23);q.bezierCurveTo(39,12,28,7,19,10);q.bezierCurveTo(8,13,6,24,12,33);q.bezierCurveTo(17,41,29,39,27,33);q.bezierCurveTo(25,28,31,29,35,29);q.bezierCurveTo(39,29,40,26,39,23);});
  dot(16,21,3,paper);dot(22,15,3,paper);dot(30,17,3,signal);dot(15,29,3,paper);break;
 case 'sequence':
  r(7,12,34,24);for(let i=0;i<3;i++){r(10+10*i,19,8,10,paper);r(10+10*i,14,5,3,signal);r(10+10*i,31,5,3,signal)}
  p([[22,21],[22,27],[27,24]],accent);break;
 case 'focus':
  for(const [a,b,dx,dy] of [[9,9,1,1],[39,9,-1,1],[9,39,1,-1],[39,39,-1,-1]]){r(dx===1?a:a-10,b-(dy===-1?3:0),10,3);r(a-(dx===-1?3:0),dy===1?b:b-10,3,10)}
  dot(24,24,8,fg);dot(24,24,5,paper);dot(24,24,2.5,accent);break;
 case 'search':
  dot(20,20,12);dot(20,20,7,paper);p([[27,27],[40,36],[36,41],[24,30]],fg);break;
 case 'split':
  stroke([[8,24],[17,24],[29,14],[37,14]],fg,4);
  stroke([[17,24],[29,34],[37,34]],accent,4);
  arrowhead(40,14,'right');arrowhead(40,34,'right',accent);break;
 case 'result':
  p([[8,24],[13,19],[20,26],[35,11],[40,16],[20,37]],fg);break;
 case 'merge':
  stroke([[8,14],[16,14],[28,24],[37,24]],fg,4);
  stroke([[8,34],[16,34],[28,24]],accent,4);
  arrowhead(41,24,'right');break;
 case 'transform':
  r(8,10,12,12);dot(33,32,7,accent);
  stroke([[23,14],[32,14],[36,18],[36,22]],fg,3);
  p([[31,20],[36,26],[41,20]],fg);
  stroke([[25,34],[16,34],[12,30],[12,26]],fg,3);
  p([[7,28],[12,22],[17,28]],fg);break;
 case 'spectrum':
  r(8,34,32,3);[7,18,26,12,5].forEach((h,i)=>r(9+i*6,33-h,3.5,h,i===2?accent:fg));break;
 case 'layers':
  p([[7,15],[24,7],[41,15],[24,23]]);
  p([[7,23],[24,31],[41,23],[41,27],[24,35],[7,27]],accent);
  p([[7,32],[24,40],[41,32],[41,36],[24,44],[7,36]],fg);break;
 case 'spatial':
  p([[24,7],[41,16],[24,25],[7,16]],paper);
  stroke([[24,7],[41,16],[24,25],[7,16],[24,7]],fg,2.5);
  p([[7,18],[22,26],[22,41],[7,33]],accent);
  p([[26,26],[41,18],[41,33],[26,41]],fg);break;
 case 'output':
  p([[11,9],[28,9],[35,16],[35,34],[11,34]]);
  p([[27,11],[27,18],[33,18]],paper);
  r(15,21,10,2,paper);r(15,26,10,2,paper);
  p([[29,23],[35,23],[35,33],[40,33],[32,41],[24,33],[29,33]],accent);break;
 case 'generate':
  spark(23,23,15,fg);spark(36,11,5,accent);spark(37,35,4,accent);break;
 case 'decompose':
  for(const [y,amp,cycles,col] of [[13,4,1,fg],[24,4,2,accent],[35,3.5,3,fg]]){
   const points=Array.from({length:37},(_,i)=>[8+i*32/36,y+amp*Math.sin(i/36*Math.PI*2*cycles)]);
   stroke(points,col,2.7);
  }break;
 }
 }finally{c.restore()}
}
