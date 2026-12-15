// A non-game teaching example. Persistent cells are the shared transition elements.
const values=[2,5,8,12,16,23,38,56,72];
function drawContent(t){
 const q=S(t,3.25,4.65),q2=S(t,7.25,8.7),check=S(t,1.3,2.2);
 const y=390,sz=mix(82,95,q2),gap=9;
 const first=48,step=96;
 text('目标',480,220,23,paper,600,'center',true);en('23',480,296,71,aqua,'center');
 for(let i=0;i<values.length;i++){
   const fade=i<=4?1-q:i===5?1:1-q2;
   const x=mix(first+i*step,480-47.5+(i-5)*step,q2);
   const active=i===4?check*(1-q):i===6?q*(1-q2):i===5?q2:0;
   const w=sz;alpha(Math.max(.025,fade),()=>{rect(x,y,w,w,active>.5?aqua:'#173965');c.strokeStyle=active>.5?aqua:dim;c.lineWidth=2;c.strokeRect(x,y,w,w);en(String(values[i]),x+w/2,y+w*.68,32,active>.5?ink:paper,'center')});
 }
 const idx=4+2*q-q2;const tx=[mix(first+idx*step,480-47.5+(idx-5)*step,q2)+sz/2,350];
 alpha(check,()=>{arrow(tx[0],tx[1]-24,tx[0],tx[1]+27,aqua);});
 const caption=t<4?'中间值 16 < 23':t<8?'中间值 38 > 23':'23 = 23';
 text(caption,480,566,30,paper,700,'center',true);
 if(t>=8){const a=ep(t,8.75,9.35);alpha(a,()=>{circ(480,610,15,aqua,true,2.5);line(473,610,478,615,aqua,2.5);line(478,615,487,604,aqua,2.5)})}
}
