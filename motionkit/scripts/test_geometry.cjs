// Node 18+: test the same pure runtime used in browser rendering.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'../runtime/geometry.js'),'utf8');
const G=vm.runInNewContext(src+'\nQUAD_GEOMETRY');
const reports=[];
for(const n of Object.keys(G.presets))for(const stagger of [true,false])for(const stepped of [true,false])reports.push(G.audit(n,{stagger,stepped}));
const q=G.presets.editorial[0].poses[0];
assert(G.distance(q,q.map(([x,y])=>[100-y*2,50+x*2]))<1e-10);
assert(!G.valid([[0,0],[2,2],[0,2],[2,0]]));
assert(!G.valid([[0,0],[1,0],[2,0],[0,1]]));
for(const n of Object.keys(G.presets))for(let i=0;i<=240;i++){
 const f=G.layout(n,i/240,0,0,600,100);
 assert(f.safe.every(Number.isFinite)&&f.safe[2]>f.safe[0]&&f.safe[3]>f.safe[1]);
}
const chosen=Array.from({length:9},(_,i)=>G.choose('demo',i));
assert(chosen.every((n,i)=>!i||n!==chosen[i-1]));
assert.equal(JSON.stringify(G.frame('editorial',.97)),JSON.stringify(G.frame('editorial',.97)));
console.log(JSON.stringify(reports,null,2));console.log('PASS: independent quadrilaterals, clone rejection, deterministic selection, safe text region');
