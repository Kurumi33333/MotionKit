function semantic(kind,x,y,size=53){c.save();c.translate(x,y);c.scale(size/48,size/48);c.strokeStyle=paper;c.fillStyle=paper;c.lineWidth=2.5;c.lineCap='round';c.lineJoin='round';const p=(a,close=false)=>{c.beginPath();a.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));if(close)c.closePath();c.stroke()};const r=(x,y,w,h)=>c.strokeRect(x,y,w,h);const f=(x,y,w,h,col=paper)=>{c.fillStyle=col;c.fillRect(x,y,w,h)};
if(kind===0){r(6,7,36,34);p([[6,34],[17,22],[24,29],[32,19],[42,30]]);circ(16,15,3,aqua)}
if(kind===1){c.font='43px "Noto Color Emoji",sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('🍌',24,25)}
if(kind===2){r(5,5,38,38);for(let j=1;j<3;j++){p([[5+j*38/3,5],[5+j*38/3,43]]);p([[5,5+j*38/3],[43,5+j*38/3]])}f(19,19,11,11,aqua)}
if(kind===3){for(let j=0;j<3;j++){f(4+j*14,10,12,29,[paper,aqua,'#347DF2'][j])}}
if(kind===4){r(3,9,42,30);for(let j=0;j<3;j++){f(7+j*12,12,5,3);f(7+j*12,33,5,3)}poly([[20,17],[31,24],[20,31]],aqua)}
if(kind===5){circ(24,24,10,aqua,true,2.5);for(let j=0;j<8;j++){let a=j*Math.PI/4;p([[24+15*Math.cos(a),24+15*Math.sin(a)],[24+20*Math.cos(a),24+20*Math.sin(a)]])}}
if(kind===6){circ(20,20,12,paper,true,3);p([[29,29],[42,42]])}
if(kind===7){r(4,8,40,32);p([[24,8],[24,40]]);f(5,9,18,30,'#347DF2');p([[8,14],[20,34],[8,34],[20,14]])}
if(kind===8){circ(24,24,19,paper,true,2.5);p([[14,24],[21,31],[35,15]])}
c.restore()}
