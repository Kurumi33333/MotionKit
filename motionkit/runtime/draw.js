const clamp=x=>Math.max(0,Math.min(1,x)),mix=(a,b,t)=>a+(b-a)*t,sm=x=>{x=clamp(x);return x*x*(3-2*x)},ease=x=>{x=clamp(x);return x*x*x*(10+x*(-15+6*x))},out=x=>1-(1-clamp(x))**4,P=(t,a,b)=>ease((t-a)/(b-a));

function rect(x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
function poly(points,col){c.fillStyle=col;c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fill()}
function line(x,y,X,Y,col=dim,w=1){c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke()}
function circ(x,y,r,col,stroke=false,w=1){c.beginPath();c.arc(x,y,r,0,Math.PI*2);if(stroke){c.strokeStyle=col;c.lineWidth=w;c.stroke()}else{c.fillStyle=col;c.fill()}}
function alpha(a,fn){if(a<=.001)return;c.save();c.globalAlpha*=clamp(a);fn();c.restore()}
function clip(x,y,w,h,fn){c.save();c.beginPath();c.rect(x,y,w,h);c.clip();fn();c.restore()}
function text(s,x,y,size,col=paper,weight=700,align='left',serif=false){c.fillStyle=col;c.font=`${weight} ${size}px "${serif?'Noto Serif CJK SC':'Noto Sans CJK SC'}",sans-serif`;c.textAlign=align;c.textBaseline='alphabetic';c.fillText(s,x,y)}
function en(s,x,y,size,col=paper,align='left'){c.save();c.translate(x,y);c.transform(1,0,-.13,1,0,0);c.font=`italic 900 ${size}px "DejaVu Sans",sans-serif`;c.textBaseline='alphabetic';c.textAlign=align;c.fillStyle=col;c.fillText(s,0,0);c.restore()}
function small(s,x,y,col=dim,align='left'){text(s,x,y,19,col,500,align)}
function image(im,x,y,w,h,blur=false){c.imageSmoothingEnabled=blur;c.drawImage(im,Math.round(x),Math.round(y),Math.round(w),Math.round(h));c.imageSmoothingEnabled=false}
