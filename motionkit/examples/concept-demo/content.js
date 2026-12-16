const values=[2,5,8,12,16,23,38,56,72];
function drawContent(t){
 const q=S(t,3.25,4.65),q2=S(t,7.25,8.7),check=S(t,1.3,2.2),y=390,sz=mix(82,95,q2),first=48,step=96;
 element('target',()=>{text('目标',480,220,23,paper,600,'center',true);en('23',480,296,71,aqua,'center')});
 element('cells',()=>{for(let i=0;i<values.length;i++){
  const fade=i<=4?1-q:i===5?1:1-q2,x=mix(first+i*step,480-47.5+(i-5)*step,q2),active=i===4?check*(1-q):i===6?q*(1-q2):i===5?q2:0,w=sz;
  alpha(Math.max(.025,fade),()=>{rect(x,y,w,w,active>.5?aqua:TOKENS.colors.waves[0]);line(x,y,x+w,y,dim,1);line(x+w,y,x+w,y+w,dim,1);line(x+w,y+w,x,y+w,dim,1);line(x,y+w,x,y,dim,1);en(String(values[i]),x+w/2,y+w*.68,32,active>.5?ink:paper,'center')});
 }});
 const idx=4+2*q-q2,tx=mix(first+idx*step,480-47.5+(idx-5)*step,q2)+sz/2;
 element('pointer',()=>alpha(check,()=>arrow(tx,326,tx,377,aqua)));
 element('explanation',()=>text(t<4?'中间值 16 < 23':t<8?'中间值 38 > 23':'23 = 23',480,566,30,paper,700,'center',true));
 if(t>=8)element('found',()=>alpha(ep(t,8.75,9.35),()=>semantic(8,460,590,40)));
}
