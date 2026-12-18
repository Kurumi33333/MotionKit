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
 const C=TOKENS.colors;
 const [px,py,angle,amp,span,spread]=oceanPose(t,times,poses);
 const COLS=192,ROWS=104;
 const cw=W/COLS,ch=H/ROWS;
 const BAYER=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
 const RAMP=['_','-','=','+','*','o','x','%','#'];
 const rad=-angle*Math.PI/180;
 const cosA=Math.cos(rad),sinA=Math.sin(rad);
 const invSpan=1/Math.max(0.25,span);
 const sp=Math.max(24,spread);

 // Pure solid ultramarine canvas base (no gradient band)
 rect(0,0,W,H,C.depth);

 // Brand-derived tones only (clean layered ASCII sea, no bright sweeping crest bars)
 const palette=[C.cobaltStrong,C.oceanMid||C.edgeBlue,C.edgeBlue,C.aqua];
 const palpha=[0.66,0.72,0.78,0.82];
 const runs=[];

 for(let r=0;r<ROWS;r++){
  const sy=(r+0.5)*ch-py;
  const by=(r&3)<<2;
  let q=0;
  while(q<COLS){
   let tone=-1,glyph='';
   const sx0=(q+0.5)*cw-px;
   const lx0=sx0*cosA-sy*sinA;
   const ly0=(sx0*sinA+sy*cosA)*invSpan;
   const k0=ly0*0.0044;
   const crest0=amp*(0.52*Math.sin(k0-t*0.72)+0.28*Math.sin(k0*2.15+t*0.48+1.1)+0.14*Math.cos(k0*3.4-t*0.95));
   const d0=lx0-crest0;
   const bayer=BAYER[by+(q&3)]/16;

   if(d0>-sp*0.85){
    const bandU=(d0+sp*0.85)/(sp*4.6);
    if(bandU<0.22){
     if(bandU+bayer*0.16>0.12){tone=0;glyph=RAMP[Math.min(2,Math.floor(bandU*12+bayer*1.8))];}
    }else if(bandU<0.44){
     tone=0;
     const l=(bandU-0.22)/0.22;
     glyph=RAMP[1+Math.min(3,Math.floor(l*3.2+bayer*1.4))];
    }else if(bandU<0.66){
     tone=1;
     const l=(bandU-0.44)/0.22;
     glyph=RAMP[2+Math.min(4,Math.floor(l*3.5+bayer*1.4))];
    }else if(bandU<0.88){
     tone=2;
     const l=(bandU-0.66)/0.22;
     glyph=RAMP[3+Math.min(4,Math.floor(l*3.6+bayer*1.4))];
    }else{
     tone=3;
     glyph=RAMP[5+Math.min(3,Math.floor(bayer*2.8))];
    }
   }else if(d0>-sp*2.15){
    const fade=1+((d0+sp*0.85)/(sp*1.30));
    const spray=0.5+0.5*Math.sin(ly0*0.018-t*1.1+lx0*0.02);
    if(fade*0.72+spray*0.28>0.82+bayer*0.22){tone=0;glyph='_';}
   }

   if(tone<0){q++;continue;}
   const q0=q;
   let str=glyph;
   q++;
   while(q<COLS){
    const sx=(q+0.5)*cw-px;
    const lx=sx*cosA-sy*sinA;
    const ly=(sx*sinA+sy*cosA)*invSpan;
    const k=ly*0.0044;
    const crest=amp*(0.52*Math.sin(k-t*0.72)+0.28*Math.sin(k*2.15+t*0.48+1.1)+0.14*Math.cos(k*3.4-t*0.95));
    const d=lx-crest;
    const bv=BAYER[by+(q&3)]/16;
    let nt=-1,ng='';
    if(d>-sp*0.85){
     const bandU=(d+sp*0.85)/(sp*4.6);
     if(bandU<0.22){
      if(bandU+bv*0.16>0.12){nt=0;ng=RAMP[Math.min(2,Math.floor(bandU*12+bv*1.8))];}
     }else if(bandU<0.44){
      nt=0;
      const l=(bandU-0.22)/0.22;
      ng=RAMP[1+Math.min(3,Math.floor(l*3.2+bv*1.4))];
     }else if(bandU<0.66){
      nt=1;
      const l=(bandU-0.44)/0.22;
      ng=RAMP[2+Math.min(4,Math.floor(l*3.5+bv*1.4))];
     }else if(bandU<0.88){
      nt=2;
      const l=(bandU-0.66)/0.22;
      ng=RAMP[3+Math.min(4,Math.floor(l*3.6+bv*1.4))];
     }else{
      nt=3;
      ng=RAMP[5+Math.min(3,Math.floor(bv*2.8))];
     }
    }else if(d>-sp*2.15){
     const fade=1+((d+sp*0.85)/(sp*1.30));
     const spray=0.5+0.5*Math.sin(ly*0.018-t*1.1+lx*0.02);
     if(fade*0.72+spray*0.28>0.82+bv*0.22){nt=0;ng='_';}
    }
    if(nt!==tone)break;
    str+=ng;q++;
   }
   runs.push({r,q0,tone,str});
  }
 }

 const fontSize=Math.min(ch*1.14,cw*1.60);
 c.save();
 c.font='700 '+fontSize+'px "Cascadia Code", "Consolas", "DejaVu Sans Mono", monospace';
 c.textAlign='left';c.textBaseline='middle';
 const adv=c.measureText?c.measureText('x').width:cw*0.6;
 const spaced='letterSpacing' in c;
 const ls=cw-adv;
 if(spaced)c.letterSpacing=ls.toFixed(3)+'px';
 const ox=spaced?(cw-adv)/2:0;

 c.globalAlpha=0.55;c.fillStyle=C.inkShadow;
 for(let i=0;i<runs.length;i++){
  const run=runs[i];
  c.fillText(run.str,run.q0*cw+ox+0.8,(run.r+0.5)*ch+0.9);
 }
 for(let i=0;i<runs.length;i++){
  const run=runs[i];
  c.globalAlpha=palpha[run.tone];c.fillStyle=palette[run.tone];
  c.fillText(run.str,run.q0*cw+ox,(run.r+0.5)*ch);
 }
 c.restore();
}
