const cv=document.querySelector('canvas'),c=cv.getContext('2d'),W=TOKENS.canvas.logicalWidth,H=TOKENS.canvas.logicalHeight,D=JOB.duration;
const {ink,paper,blue,aqua,dim,white}=TOKENS.colors;
const T=[...JOB.chapters.map(ch=>ch.start),D];
const S=(t,a,b)=>ease((t-a)/(b-a));
const ep=(t,a,b)=>out((t-a)/(b-a));
function load(url){return new Promise((resolve,reject)=>{let im=new Image();im.onload=()=>resolve(im);im.onerror=()=>reject(new Error('Asset load failed: '+url.slice(0,80)));im.src=url})}
