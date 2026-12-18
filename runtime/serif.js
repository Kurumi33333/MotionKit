// All text uses build-time vector outlines, never browser font fallback.
const serifCache=new Map();
function serifMetrics(value,size,weight=700){
 const font=SERIF_ART[weight>=600?'700':'400'];
 let width=0,asc=0,desc=0;
 for(const ch of String(value)){
  const g=font.glyphs[ch];
  if(!g)throw Error('Missing outlined character '+JSON.stringify(ch)+'; add it to job.glyphs and rebuild');
  width+=g[1]*size;asc=Math.max(asc,g[2][3]*size);desc=Math.max(desc,-g[2][1]*size);
 }
 return {width,actualBoundingBoxAscent:asc,actualBoundingBoxDescent:desc};
}
function serifDraw(value,x,y,size,{weight=700,align='left',italic=false}={}){
 const font=SERIF_ART[weight>=600?'700':'400'],m=serifMetrics(value,size,weight);
 let off=align==='center'?-m.width/2:['right','end'].includes(align)?-m.width:0;
 c.save();c.translate(x+off,y);if(italic)c.transform(1,0,-.13,1,0,0);
 for(const ch of String(value)){
  const g=font.glyphs[ch],key=(weight>=600?'700':'400')+ch;
  if(g[0]){if(!serifCache.has(key))serifCache.set(key,new Path2D(g[0]));c.save();c.scale(size/font.units,-size/font.units);c.fill(serifCache.get(key));c.restore()}
  c.translate(g[1]*size,0);
 }
 c.restore();
}
