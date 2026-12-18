// Independent Quadrilateral Deconstruction (IQD) — authored families, no random per-frame jitter.
const QUAD_GEOMETRY = (function makeGeometry(){
 const presets={
  editorial:[
   {role:"back",color:"blue",poses:[[[38,18],[292,52],[253,130],[7,91]],[[0,48],[240,0],[303,88],[32,116]],[[35,0],[299,31],[268,82],[12,130]]]},
   {role:"accent",color:"aqua",poses:[[[4,73],[304,12],[280,48],[19,116]],[[20,0],[300,39],[256,62],[0,31]],[[0,93],[300,50],[281,79],[40,119]]]},
   {role:"face",color:"paper",poses:[[[20,30],[276,23],[246,95],[8,84]],[[33,15],[278,32],[292,91],[4,76]],[[5,39],[287,11],[263,87],[21,99]]]}
  ],
  ribbon:[
   {role:"back",color:"blue",poses:[[[20,20],[300,5],[282,115],[0,100]],[[0,24],[294,38],[306,104],[20,127]]]},
   {role:"accent",color:"aqua",poses:[[[0,80],[302,53],[288,78],[16,117]],[[85,0],[304,12],[280,33],[57,29]]]},
   {role:"face",color:"paper",poses:[[[15,26],[277,15],[262,89],[26,96]],[[22,18],[285,28],[274,104],[5,90]]]}
  ],
  split:[
   {role:"back",color:"blue",poses:[[[5,12],[288,37],[304,110],[25,127]],[[15,40],[300,5],[281,120],[0,108]]]},
   {role:"accent",color:"aqua",poses:[[[210,15],[300,0],[281,12],[191,27]],[[0,48],[105,5],[126,13],[19,60]]]},
   {role:"face",color:"paper",poses:[[[17,23],[279,43],[265,98],[0,85]],[[20,16],[280,20],[260,94],[7,101]]]}
  ]
 };
 const clamp01=x=>Math.max(0,Math.min(1,x));
 const lerp=(a,b,u)=>a+(b-a)*u;
 const smooth=u=>u*u*u*(10+u*(-15+6*u));
 const cross=(a,b,c)=>(b[0]-a[0])*(c[1]-b[1])-(b[1]-a[1])*(c[0]-b[0]);
 function valid(q){return Array.isArray(q)&&q.length===4&&q.every(p=>Array.isArray(p)&&p.length===2&&p.every(Number.isFinite))&&q.every((p,i)=>cross(p,q[(i+1)%4],q[(i+2)%4])>1e-5)}
 function descriptor(q){const v=q.map((p,i)=>[q[(i+1)%4][0]-p[0],q[(i+1)%4][1]-p[1]]),l=v.map(p=>Math.hypot(...p)),sum=l.reduce((a,b)=>a+b,0);return l.map((n,i)=>[n/sum,(v[i][0]*v[(i+1)%4][0]+v[i][1]*v[(i+1)%4][1])/(n*l[(i+1)%4])])}
 function distance(a,b){const da=descriptor(a);let best=Infinity;for(const rev of [false,true])for(let k=0;k<4;k++){let q=Array.from({length:4},(_,i)=>b[(k+(rev?-i:i)+8)%4]);let db=descriptor(q);best=Math.min(best,Math.sqrt(da.reduce((s,v,i)=>s+4*(v[0]-db[i][0])**2+(v[1]-db[i][1])**2,0)/4))}return best}
 function sample(layer,phase,stepped=false){let p=clamp01(phase);if(stepped)p=Math.floor(p*12+1e-9)/12;const n=layer.poses.length-1,k=Math.min(n-1,Math.floor(p*n)),u=smooth(p*n-k);return layer.poses[k].map((v,i)=>v.map((x,j)=>lerp(x,layer.poses[k+1][i][j],u)))}
 function frame(name,phase,{stagger=true,stepped=false}={}){const layers=presets[name];if(!layers||!Number.isFinite(phase))throw Error("Invalid geometry preset or phase");return layers.map((layer,i)=>{const delay=stagger?[0,.09,.17][i]:0;const p=clamp01((phase-delay)/(1-delay));return {role:layer.role,color:layer.color,points:sample(layer,p,stepped)}})}
 function audit(name,{samples=240,minDistance=.045,stagger=true,stepped=false}={}){let min=Infinity;for(let i=0;i<=samples;i++){const f=frame(name,i/samples,{stagger,stepped});for(let j=0;j<f.length;j++){if(!valid(f[j].points))throw Error("Invalid quad "+name+" "+i+" "+j);for(let k=0;k<j;k++){let d=distance(f[j].points,f[k].points);min=Math.min(min,d);if(d<minDistance)throw Error("Duplicate-like layers "+name+" "+i+" "+d)}}}return {name,samples:samples+1,minDistance:min,stagger,stepped}}
 function choose(seed,index=0){if(!Number.isInteger(index)||index<0)throw Error("Invalid variant index");let h=2166136261;for(const ch of String(seed))h=Math.imul(h^ch.codePointAt(0),16777619);const names=Object.keys(presets);return names[((h>>>0)%names.length+index)%names.length]}
 // Safe rectangle inside a convex face: horizontal spans at two interior y levels.
 function safeRect(q){if(!valid(q))throw Error("Invalid face");let lo=Math.min(...q.map(p=>p[1])),hi=Math.max(...q.map(p=>p[1]));let y0=lerp(lo,hi,.27),y1=lerp(lo,hi,.73);
 function span(y){let xs=[];for(let i=0;i<4;i++){let a=q[i],b=q[(i+1)%4];if(y>=Math.min(a[1],b[1])&&y<=Math.max(a[1],b[1])&&a[1]!==b[1])xs.push(lerp(a[0],b[0],(y-a[1])/(b[1]-a[1])))}return [Math.min(...xs),Math.max(...xs)]}
 let a=span(y0),b=span(y1),x0=Math.max(a[0],b[0]),x1=Math.min(a[1],b[1]);if(!(x1>x0))throw Error("Empty text region");return [x0,y0,x1,y1]}
 function layout(name,phase,x,y,w,h,options={}){if(![x,y,w,h].every(Number.isFinite)||w<=0||h<=0)throw Error("Invalid plate bounds");let layers=frame(name,phase,options).map(l=>({...l,points:l.points.map(([a,b])=>[x+a*w/304,y+b*h/130])}));return {layers,safe:safeRect(layers.find(l=>l.role==="face").points)}}
 return {presets,valid,distance,frame,audit,choose,safeRect,layout};
})();

function titlePlateLimits(){
 const limits=typeof TOKENS!=="undefined"&&TOKENS.brand&&TOKENS.brand.geometry&&TOKENS.brand.geometry.titlePlate;
 if(!limits||!(limits.maxChars>=1)||!(limits.maxWidthRatio>=1))throw Error("Title plate limits missing from tokens");
 return limits;
}
function drawQuadPlate(x,y,w,h,{variant='editorial',phase=1,stagger=true,stepped=false,colors={}}={}){
 const limits=titlePlateLimits();
 if(Number.isFinite(w)&&Number.isFinite(h)&&h>0&&w>h*limits.maxWidthRatio)throw Error("Title plate too wide: "+w+"x"+h+" exceeds "+limits.maxWidthRatio+":1");
 const f=QUAD_GEOMETRY.layout(variant,phase,x,y,w,h,{stagger,stepped});
 for(const layer of f.layers)poly(layer.points,colors[layer.role]||TOKENS.colors[layer.color]);
 return f.safe;
}
