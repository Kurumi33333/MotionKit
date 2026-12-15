const DEFAULT_WAVE_POSES=[
 // x, y, angle (degrees), amplitude, length, accent spread, crest offset
 [670,350,-12,145,1.12,60,0],   // opening: large right-hand wave
 [480,465,83,100,1.15,83,0],    // generation: rising sea / shared ground for three views
 [488,360,3,64,1.06,65,0],      // reconstruction: before/after split
 [300,365,-170,124,1.14,72,0],  // palette: wave rolls to the left
 [480,478,-270,55,1.12,87,0],   // animation: horizontal film-strip ground
 [650,338,-386,120,1.13,65,0]   // normal map: right-hand blue light stage
];
function oceanPose(t, times=T, poses=DEFAULT_WAVE_POSES){
 let v=poses[0].slice();
 // Broad motion begins before the title change and settles after it.
 for(let i=1;i<poses.length;i++){
   const u=clamp((t-(times[i]-TOKENS.motion.waveLead))/TOKENS.motion.waveDuration), q=u*u*u*(u*(u*6-15)+10);
   if(u<=0)break;
   v=poses[i-1].map((x,k)=>mix(x,poses[i][k],q));
   if(u<1){v[3]+=45*Math.sin(Math.PI*q);break;}
 }
 // Slow surface motion is subordinate to the much larger composition changes.
 v[0]+=11*Math.sin(t*.8);v[1]+=9*Math.sin(t*.65+.6);v[3]+=12*Math.sin(t*.9);
 return v;
}
function oceanRibbon(t, times=T, poses=DEFAULT_WAVE_POSES){
 const [x,y,angle,amp,span,spread]=oceanPose(t,times,poses);
 c.save();c.translate(x,y);c.rotate(angle*Math.PI/180);c.scale(1,span);
 function shape(offset,col,outline=false,width=1){
   // Extend past the whole viewport, so a rotation never exposes an empty corner.
   c.beginPath();c.moveTo(offset+amp*.55,-1450);
   c.bezierCurveTo(offset+amp*.55,-920,offset-amp*.94,-650,offset-amp*.45,-420);
   c.bezierCurveTo(offset+amp*.08,-230,offset+amp*1.04,-150,offset+amp*.42,0);
   c.bezierCurveTo(offset-amp*.86,265,offset-amp*.72,370,offset+amp*.36,570);
   c.bezierCurveTo(offset+amp*.8,780,offset-amp*.22,1080,offset-amp*.2,1450);
   if(outline){c.strokeStyle=col;c.lineWidth=width;c.stroke();}
   else{c.lineTo(2400,1450);c.lineTo(2400,-1450);c.closePath();c.fillStyle=col;c.fill();}
 }
 shape(-spread*.55,TOKENS.colors.waves[0]);
 shape(0,TOKENS.colors.waves[1]);
 shape(spread*.65,TOKENS.colors.waves[2]);
 shape(spread*1.8,TOKENS.colors.waves[3]);
 shape(spread*3.2,TOKENS.colors.waves[4]);
 shape(spread*.25,TOKENS.colors.waveLines[0],true,1.8);
 shape(spread*1.15,TOKENS.colors.waveLines[1],true,1.2);
 c.restore();
}
