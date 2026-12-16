const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.resolve(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8');
const catalog=JSON.parse(read('component-registry.json')).semantic_icons;
const legacy=['image','nano-banana','grid','palette','sequence','focus','search','split','result','merge','transform','spectrum','layers','spatial','output'];
assert.deepEqual(catalog.slice(0,15).map(x=>x.name),legacy);
assert.equal(new Set(catalog.map(x=>x.name)).size,catalog.length);
assert.deepEqual(catalog.map(x=>x.id),catalog.map((_,i)=>i));
const tokens=JSON.parse(read('runtime/tokens.json'));
let ops=[],depth=0;
const c=new Proxy({}, {get(_,k){return (...a)=>{if(k==='save')depth++;if(k==='restore')depth--;ops.push([k,...a]);}},set(_,k,v){ops.push([k,v]);return true;}});
const ctx=vm.createContext({c,TOKENS:tokens});
vm.runInContext(['draw','geometry','icons'].map(n=>read('runtime/'+n+'.js')).join('\n'),ctx);
assert.equal(vm.runInContext('JSON.stringify(SEMANTIC_ICON_NAMES)',ctx),JSON.stringify(catalog.map(x=>x.name)));
function trace(key){ops=[];ctx.key=key;vm.runInContext('semantic(key,0,0,48)',ctx);assert.equal(depth,0);assert(ops.length>15);return JSON.stringify(ops);}
const shapes=JSON.parse(vm.runInContext('JSON.stringify(SEMANTIC_GLYPHS)',ctx));
assert.deepEqual(Object.keys(shapes),catalog.map(x=>x.name));
assert(!read('runtime/icons.js').includes('drawQuadPlate'),'glyph must stand without a plate');
for(const [name,pieces] of Object.entries(shapes)){assert(pieces.length>=3&&pieces.length<=6,name+' independent pieces');for(const [role,pts] of pieces){assert(['paper','aqua','blue'].includes(role));assert(pts.length>=3&&pts.every(p=>p.length===2&&p.every(v=>Number.isFinite(v)&&v>=0&&v<=48)),name+' bounds');const area=Math.abs(pts.reduce((s,p,i)=>{const q=pts[(i+1)%pts.length];return s+p[0]*q[1]-q[0]*p[1]},0))/2;assert(area>=8,name+' nontrivial piece');}}
const signatures=[];
for(const item of catalog){const named=trace(item.name);assert.equal(named,trace(item.id));signatures.push(named);}
assert.equal(new Set(signatures).size,catalog.length);
for(const bad of ['invalid','6',-1,99,null,true,1.5,undefined]){ctx.key=bad;assert.throws(()=>vm.runInContext('semantic(key,0,0,48)',ctx),/Unknown semantic icon/);assert.equal(depth,0);}
for(const file of ['preview/template.html','preview/index.html']){const s=read(file);assert.deepEqual([...s.matchAll(/data-icon="([^"]+)"/g)].map(m=>m[1]),catalog.map(x=>x.name));for(const item of catalog)assert(s.includes('data-icon="'+item.name+'" aria-hidden="true"></canvas><strong>'+item.zh+'</strong><span>'+item.en+'</span>'));}
console.log('PASS '+catalog.length+' registered icons, drawing dispatch, legacy compatibility, invalid inputs and preview coverage');
