window.ready=(async()=>{await document.fonts.load('43px "'+TOKENS.fonts.emoji+'"','🍌');if(typeof initContent==='function')await initContent()})();
window.duration=D;
window.renderAtTime=t=>{GATE_TRACE.events=[];GATE_TRACE.frame=null;c.setTransform(cv.width/W,0,0,cv.height/H,0,0);c.globalAlpha=1;c.imageSmoothingEnabled=false;t=Math.min(D-.000001,Math.max(0,t));background(t);c.save();drawContent(t);c.restore();header(t)};
window.ready.then(()=>{if(!location.search.includes('render')&&!window.NO_PLAY){let start=performance.now();function loop(now){window.renderAtTime(((now-start)/1000)%D);requestAnimationFrame(loop)}requestAnimationFrame(loop)}else window.renderAtTime(0)});
