// Solid semantic glyphs. Each badge reuses the website's IQD quadrilateral plate.
function semantic(kind,x,y,size=53){c.save();c.translate(x,y);c.scale(size/48,size/48);const C=TOKENS.colors,fg=C.ink,accent=C.blue,signal=C.aqua;const variants=["editorial","ribbon","split"];drawQuadPlate(0,0,48,48,{variant:variants[Math.abs(kind)%variants.length],phase:1,stagger:true,stepped:true});const fill=(pts,color=fg)=>poly(pts,color);
if(kind===0){circ(34,13,4,signal);fill([[7,36],[17,20],[25,29],[32,18],[42,36]],accent)}
else if(kind===1){c.fillStyle=signal;c.beginPath();c.moveTo(8,13);c.bezierCurveTo(12,34,27,42,40,20);c.bezierCurveTo(29,32,18,28,8,13);c.closePath();c.fill();fill([[8,12],[13,9],[16,13],[11,16]],accent);fill([[37,18],[42,18],[41,23],[37,22]],accent)}
else if(kind===2){rect(8,9,12,12,accent);rect(27,9,12,12,signal);rect(8,27,12,12,signal);rect(27,27,12,12,accent)}
else if(kind===3){circ(23,24,16,accent);circ(17,18,3,C.paper);circ(28,16,3,C.paper);circ(32,26,3,C.paper);circ(20,31,3,C.paper);circ(35,36,3,signal)}
else if(kind===4){rect(7,11,10,26,accent);rect(19,11,10,26,signal);rect(31,11,10,26,accent);rect(9,14,6,3,C.paper);rect(21,14,6,3,C.paper);rect(33,14,6,3,C.paper);rect(9,31,6,3,C.paper);rect(21,31,6,3,C.paper);rect(33,31,6,3,C.paper)}
else if(kind===5){fill([[24,5],[29,18],[43,24],[29,29],[24,43],[19,29],[5,24],[19,18]],signal);circ(24,24,5,accent)}
else if(kind===6){circ(19,19,12,accent);circ(19,19,6,C.paper);fill([[27,27],[42,40],[38,44],[24,30]],signal)}
else if(kind===7){fill([[7,9],[20,12],[20,36],[7,39]],accent);fill([[28,12],[41,9],[41,39],[28,36]],signal);rect(23,10,2,28,C.paper)}
else if(kind===8){fill([[5,25],[13,18],[21,27],[37,10],[44,17],[21,40]],accent)}
else if(kind===9){fill([[6,9],[18,13],[18,20],[6,24]],accent);fill([[6,24],[18,28],[18,35],[6,39]],signal);fill([[18,19],[35,19],[43,24],[35,29],[18,29]],fg)}
else if(kind===10){fill([[7,10],[19,7],[21,20],[9,23]],accent);fill([[27,27],[40,24],[42,38],[29,41]],signal);fill([[19,20],[29,20],[29,25],[19,25]],fg)}
else if(kind===11){rect(7,28,6,11,accent);rect(16,18,6,21,signal);rect(25,10,6,29,accent);rect(34,22,6,17,signal)}
else if(kind===12){fill([[7,12],[25,7],[39,14],[20,20]],accent);fill([[7,23],[24,17],[41,25],[21,31]],signal);fill([[8,34],[24,29],[39,36],[21,42]],fg)}
else if(kind===13){fill([[24,6],[42,16],[24,26],[6,16]],signal);fill([[6,19],[22,29],[22,44],[6,34]],accent);fill([[26,29],[42,19],[42,34],[26,44]],fg)}
else if(kind===14){rect(7,10,21,28,accent);fill([[23,18],[40,18],[40,10],[47,24],[40,38],[40,30],[23,30]],signal)}
else{fill([[8,8],[40,8],[40,40],[8,40]],accent);circ(24,24,6,signal)}c.restore()}
