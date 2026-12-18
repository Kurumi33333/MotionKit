// Domain-neutral MG scene and motion primitives. Use shared object data across chapters.
function sharedPose(t,a,b,from,to){const u=S(t,a,b);return Object.fromEntries(Object.keys(from).map(k=>[k,mix(from[k],to[k],u)]))}
function withPose(p,draw){c.save();c.translate(p.x||0,p.y||0);c.rotate((p.angle||0)*Math.PI/180);c.scale(p.scale||1,p.scale||1);draw();c.restore()}
function morphPolygon(t,a,b,A,B,color){if(A.length!==B.length)throw Error('Polygon vertex counts must match');let u=S(t,a,b);poly(A.map((p,i)=>p.map((v,k)=>mix(v,B[i][k],u))),color)}
function revealRect(t,a,b,x,y,w,h,draw){clip(x,y,w*S(t,a,b),h,draw)}
function stagger(t,a,b,i,delay=.07){return S(t,a+i*delay,b+i*delay)}
function compare({left,right,leftLabel,rightLabel,x=64,y=228,w=350,h=350}){left(x,y,w,h);right(W-x-w,y,w,h);arrow(x+w+25,y+h/2,W-x-w-25,y+h/2);text(leftLabel,x+w/2,y+h+37,24,paper,700,'center',true);text(rightLabel,W-x-w/2,y+h+37,24,paper,700,'center',true)}
function flowNodes(nodes,{x=80,y=360,w=800}={}){let step=w/Math.max(1,nodes.length-1);nodes.forEach((n,i)=>{let X=x+i*step;if(i)arrow(X-step+50,y,X-50,y);if(n.draw)n.draw(X,y);else circ(X,y,34,n.color||blue);text(n.label,X,y+83,22,paper,600,'center',true)})}
function spriteFrame(im,frames,t,x,foot,scale=1){let period=frames.reduce((a,f)=>a+f.duration_ms,0);if(period<=0)throw Error('Invalid sprite timing');let ms=((t*1000)%period+period)%period;let f=frames.find(f=>{ms-=f.duration_ms;return ms<0})||frames.at(-1);let [sx,sy,w,h]=f.rect;c.imageSmoothingEnabled=false;c.drawImage(im,sx,sy,w,h,Math.round(x-w*scale/2),Math.round(foot-h*scale),w*scale,h*scale)}
