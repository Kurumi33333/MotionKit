function drawContent(t){
 const q=S(t,3,5),x=mix(260,700,q);
 element('subject',()=>circ(x,390,80,aqua));
 element('label',()=>text('示例主体',x,510,26,paper,700,'center',true));
}
