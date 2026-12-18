// Project-specific signal model and lane choreography. The shared runtime supplies
// the drawing, typography, easing and semantic background APIs.
const FREQ=[1,3,7],AMP=[1.0,0.58,0.36],WSPD=0.085;
const WCOL=[aqua,paper,dim];
function compVal(u,x,t){return AMP[u]*Math.sin(2*Math.PI*FREQ[u]*(x-WSPD*t));}
function sumPts(x0,x1,yc,g,t,act,step){
 const pts=[],n=Math.max(2,Math.round((x1-x0)/step));
 for(let i=0;i<=n;i++){const x=i/n;let v=0;for(let u=0;u<3;u++)v+=act[u]*compVal(u,x,t);pts.push([x0+(x1-x0)*x,yc-v*g]);}
 return pts;
}
function singlePts(u,x0,x1,yc,g,t,step){
 const pts=[],n=Math.max(2,Math.round((x1-x0)/step));
 for(let i=0;i<=n;i++){const x=i/n;pts.push([x0+(x1-x0)*x,yc-compVal(u,x,t)*g]);}
 return pts;
}
function laneAt(t,u){
 const q1=S(t,4.78+u*0.045,6.45+u*0.045),q2=S(t,9.8,10.75);
 return {
  x0:mix(mix(76,250,q1),76,q2),
  x1:mix(884,402,q2),
  yc:mix(mix(396,[292,402,512][u],q1),[298,393,488][u],q2),
  g:mix(mix(68,50,q1),30,q2)
 };
}

function drawContent(t){

 // ── Composite waveform: opening hero reveal, then top reference wave + final rebuild ──
 element('hero_wave',()=>{
  if(t<5.02){
   const a=1-S(t,4.62,5.0);
   if(a>.001)alpha(a,()=>{
    alpha(0.3*ep(t,0.1,0.8),()=>line(76,396,884,396,dim,1));
    const reveal=clamp(t/1.65),xe=mix(76,884,out(reveal));
    c.save();c.lineCap='round';c.lineJoin='round';
    const pts=sumPts(76,xe,396,68,t,[1,1,1],3.5);
    for(let i=1;i<pts.length;i++)line(pts[i-1][0],pts[i-1][1],pts[i][0],pts[i][1],ink,7.5);
    for(let i=1;i<pts.length;i++)line(pts[i-1][0],pts[i-1][1],pts[i][0],pts[i][1],white,4.5);
    c.restore();
    if(reveal<1){
     let v=0;const xr=(xe-76)/808;for(let u=0;u<3;u++)v+=compVal(u,xr,t);
     alpha(1-S(reveal,0.82,1),()=>{circ(xe,396-v*68,6,aqua);circ(xe,396-v*68,11,aqua,true,1.5);});
    }
   });
  }else if(t>=17.1){
   const q=S(t,17.1,18.55),q2=S(t,22.95,23.95);
   const x0=mix(mix(546,104,q),104,q2),x1=mix(mix(896,444,q),856,q2);
   const yc=mix(mix(393,252,q),258,q2),g=mix(mix(46,24,q),25,q2);
   let act=[1,1,1];
   if(t>23.6)act=[1,clamp(1-S(t,23.75,24.55)+S(t,25.55,26.35)),clamp(1-S(t,23.9,24.75)+S(t,26.55,27.35))];
   const col=t<23.6?white:act[2]>=.5&&act[1]>=.5?white:act[1]>=.5?paper:aqua;
   alpha(0.28,()=>line(x0,yc,x1,yc,dim,1));
   c.save();c.lineCap='round';c.lineJoin='round';
   const pts=sumPts(x0,x1,yc,g,t,act,3.5);
   for(let i=1;i<pts.length;i++)line(pts[i-1][0],pts[i-1][1],pts[i][0],pts[i][1],ink,6.8);
   for(let i=1;i<pts.length;i++)line(pts[i-1][0],pts[i-1][1],pts[i][0],pts[i][1],col,3.8);
   c.restore();
  }
 });

 // ── Three pure sine lanes: peel out of the hero curve, then compress into the compare left box ──
 element('component_waves_2',()=>{
  if(t<4.78||t>=10.6)return;
  c.save();c.lineCap='round';c.lineJoin='round';
  for(let u=0;u<3;u++){
   const a=ep(t,4.80+u*0.05,5.10+u*0.05);
   if(a<=.001)continue;
   alpha(a,()=>{
    const gg=laneAt(t,u);
    const pts=singlePts(u,gg.x0,gg.x1,gg.yc,gg.g,t,3.5);
    for(let i=1;i<pts.length;i++)line(pts[i-1][0],pts[i-1][1],pts[i][0],pts[i][1],ink,7);
    for(let i=1;i<pts.length;i++)line(pts[i-1][0],pts[i-1][1],pts[i][0],pts[i][1],WCOL[u],3.6);
   });
  }
  c.restore();
 });

 // ── Lane labels: index, colour tick, name and interval-cycle count ──
 element('lane_labels',()=>{
  const a=ep(t,6.25,6.8)*(1-S(t,9.5,9.85));
  if(a<=.001)return;
  const names=['慢波','中波','快波'],desc=['区间内 1 周期','区间内 3 周期','区间内 7 周期'],ys=[292,402,512];
  alpha(a,()=>{
   for(let u=0;u<3;u++){
    const y=ys[u];
    rect(64,y-27,5,54,WCOL[u]);
    en('0'+(u+1),86,y-14,20,WCOL[u]);
    text(names[u],86,y+24,30,paper,700);
    small(desc[u],162,y+24,paper);
   }
  });
 });

 // ── Comparison: three simple waves → arrow → reconstructed complex wave ──
 element('compare_panel',()=>{
  if(t<10.6||t>=17.1)return;
  compare({
   x:64,y:228,w:350,h:330,
   leftLabel:'三个简单波',rightLabel:'复杂波形',
   left:()=>{
    const fade=1-S(t,16.72,17.05);
    alpha(fade,()=>{
     c.save();c.lineCap='round';c.lineJoin='round';
     for(let u=0;u<3;u++){
      const gg=laneAt(t,u);
      const pts=singlePts(u,gg.x0,gg.x1,gg.yc,gg.g,t,3.5);
      for(let i=1;i<pts.length;i++)line(pts[i-1][0],pts[i-1][1],pts[i][0],pts[i][1],ink,7);
      for(let i=1;i<pts.length;i++)line(pts[i-1][0],pts[i-1][1],pts[i][0],pts[i][1],WCOL[u],3.6);
     }
     c.restore();
    });
   },
   right:()=>{
    c.save();c.lineCap='round';c.lineJoin='round';
    const pts=sumPts(546,896,393,46*S(t,10.6,12.0),t,[1,1,1],3.5);
    for(let i=1;i<pts.length;i++)line(pts[i-1][0],pts[i-1][1],pts[i][0],pts[i][1],ink,7.5);
    for(let i=1;i<pts.length;i++)line(pts[i-1][0],pts[i-1][1],pts[i][0],pts[i][1],white,4);
    c.restore();
   }
  });
 });

 // ── Addition operators reuse the registered vector-text API ──
 element('plus_marks',()=>{
  if(t<10.6||t>=17.1)return;
  const a=ep(t,11.15,11.75)*(1-S(t,16.3,16.8));
  if(a<=.001)return;
  alpha(a,()=>{for(const y of [352,444])text('+',239,y+10,30,aqua,700,'center',true);});
 });

 // ── Spectrum chart: explicit relative axes, calibrated ticks and stable bar heights ──
 element('spectrum_chart',()=>{
  if(t<17.1)return;
  const base=524,ampScale=176,xAt=f=>140+86*f,hw=[24,21,26],names=['慢波','中波','快波'],T0=[24.55,25.55,26.55];
  const aAxis=ep(t,17.2,17.8);
  if(aAxis>.001)alpha(aAxis,()=>{
   arrow(140,base,868,base,dim,1.6);
   arrow(140,base,140,336,dim,1.6);
   // The vertical scale is relative amplitude, not an absolute physical unit.
   for(const value of [0,0.5,1]){
    const y=base-ampScale*value;
    alpha(value===0?0.12:0.25,()=>line(140,y,868,y,dim,.8));
    line(132,y,140,y,dim,1.1);
    small(value===0?'0':value.toFixed(1),124,y+6,paper,'right');
   }
   for(let f=1;f<=8;f++){const x=xAt(f);line(x,base,x,base+8,dim,1);}
   small('相对振幅 A',154,330,paper);
   small('频率 f（区间周期数）',560,620,paper,'center');
   small('示意频谱 · 幅值为相对量',700,314,paper,'center');
  });
  for(let i=0;i<3;i++){
   const x=xAt(FREQ[i]),grow=S(t,17.35+i*0.14,18.55+i*0.14);
   if(grow<=.001)continue;
   const e=limitedSpring(t-T0[i])*(1-S(t,T0[i]+1.05,T0[i]+1.55));
   // Do not let spring overshoot distort the amplitude represented by the bar height.
   const h=AMP[i]*ampScale*grow,k=clamp(h/60),topY=base-h,w=hw[i];
   poly([[x-w,base],[x+w*0.94,base],[x+w*0.80,topY+2*k],[x-w*0.92,topY-4*k]],WCOL[i]);
   if(e>.01)alpha(clamp(e)*.7,()=>rect(x-w,base+2,2*w,4,aqua));
   const aLab=ep(t,18.25+i*0.12,18.75+i*0.12);
   if(aLab>.001)alpha(aLab,()=>{
    en(String(FREQ[i]),x,560,26,paper,'center');
    text(names[i],x,586,20,paper,700,'center');
   });
  }
 });

 // ── Top-band annotation naming the operation between waveform and spectrum ──
 element('transform_note',()=>{
  if(t<17.1)return;
  const a=ep(t,17.55,18.1)*(1-S(t,22.9,23.4));
  if(a<=.001)return;
  alpha(a,()=>{
   arrow(464,252,542,252,aqua,3);
   text('傅里叶变换',560,266,34,white,700);
   small('复杂波形',444,310,paper,'right');
  });
 });

 // ── Subtitles: one line per beat, kerning via serifMetrics, accent words in aqua ──
 element('caption',()=>{
  const seg=(parts,a)=>{
   if(a<=.001)return;
   let tot=0;for(const p of parts)tot+=serifMetrics(p[0],28,700).width;
   let x=480-tot/2;
   alpha(a,()=>{for(const p of parts){text(p[0],x,648,28,p[1],700);x+=serifMetrics(p[0],28,700).width;}});
  };
  if(t<5.2)seg([['一段',paper],['复杂',aqua],['的波形，该怎么看懂？',paper]],ep(t,0.9,1.4)*(1-S(t,4.5,4.9)));
  else if(t<10.6)seg([['其实，它只是',paper],['三个简单波',aqua],['叠在一起',paper]],ep(t,5.9,6.4)*(1-S(t,9.3,9.7)));
  else if(t<17.1)seg([['三个波相加，',paper],['正好还原',aqua],['原来的波形',paper]],ep(t,11.4,12.0)*(1-S(t,16.4,16.85)));
  else if(t<23.6)seg([['示意频谱：',aqua],['各频率成分的相对强度',paper]],ep(t,18.2,18.8)*(1-S(t,22.8,23.2)));
  else seg([['拆得开，也拼得回：',paper],['这就是傅里叶变换',aqua]],ep(t,24.6,25.2));
 });

}
