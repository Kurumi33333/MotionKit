#!/usr/bin/env node
// Static planning + scoped implementation checks. Acorn parses JS, not regex.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const acorn=require('acorn'),walk=require('acorn-walk');
const {auditRuntime:auditAsciiRuntime}=require('./ascii-density-gate.cjs');
const root=path.resolve(__dirname,'..');
const reg=JSON.parse(fs.readFileSync(path.join(root,'component-registry.json'),'utf8'));
const validIcon=value=>reg.semantic_icons.some(item=>value===item.id||value===item.name);
const digest=s=>crypto.createHash('sha256').update(s).digest('hex');
function check(job,source,plan,mode='code'){
 const issues=[],review=[],fail=(code,msg)=>issues.push({code,msg});
 const asciiReport=auditAsciiRuntime();
 for(const item of asciiReport.issues)fail('ASCII_DENSITY_GATE',item.message||item.code);
 for(const chapter of job.chapters||[])if(chapter.icon!=null&&!validIcon(chapter.icon))fail('ICON_SEMANTIC','Unknown chapter icon: '+String(chapter.icon));
 const canonical=x=>reg.aliases[x]||x;
 if(!plan||!Array.isArray(plan.elements)||!plan.elements.length){fail('PLAN_REQUIRED','Create component-plan.json with elements before writing code');return {status:'BLOCK',issues,review}}
 const ids=new Set(),byId=new Map();
 for(const e of plan.elements){
  if(!e||typeof e.id!=='string'||!e.id||ids.has(e.id)){fail('ELEMENT_ID','Each element needs a unique id');continue}
  ids.add(e.id);byId.set(e.id,e);
  const role=canonical(e.role),known=Object.hasOwn(reg.components,role);
  if(known){
   if(e.mode!=='reuse'||!reg.components[role].includes(e.api))fail('REUSE_REQUIRED',e.id+': '+role+' must use '+reg.components[role].join(' / '));
  }else{
   if(e.mode!=='new'||typeof e.reason!=='string'||!e.reason.trim()||!Array.isArray(e.dependencies))fail('NOVELTY_DECLARATION',e.id+': declare new capability, reason and dependencies');
   else review.push({id:e.id,reason:e.reason});
   for(const d of e.dependencies||[]){if(!reg.components[canonical(d)])fail('UNKNOWN_DEPENDENCY',e.id+': '+d)}
  }
 }
 if(job.style!=='geometry-plates')fail('PROFILE','New projects must use geometry-plates');
 if(mode==='plan')return {status:issues.length?'BLOCK':review.length?'REVIEW':'PASS',issues,review};
 let ast;try{ast=acorn.parse(source,{ecmaVersion:'latest',sourceType:'script',locations:true})}catch(e){fail('PARSE',e.message);return {status:'BLOCK',issues,review}}
 const approved=new Set(Object.values(reg.components).flat()),seen=new Map(),scopeNodes=new Set(),parents=new Map();
 const reserved=new Set([...approved,...reg.primitive,'element','drawContent','TOKENS','JOB','ASSETS','c','cv','W','H','D','T','SERIF_ART','QUAD_GEOMETRY','window','document']);
 function callsIn(node){const calls=[];walk.simple(node,{CallExpression(n){if(n.callee.type==='Identifier')calls.push(n.callee.name)}});return calls}
 walk.fullAncestor(ast,(n,state,anc)=>{
  parents.set(n,anc.slice(0,-1));
  if(n.type==='CallExpression'&&n.callee.type==='Identifier'&&n.callee.name==='element'){
   const [id,fn]=n.arguments;
   if(id?.type!=='Literal'||typeof id.value!=='string'||!byId.has(id.value)||!['ArrowFunctionExpression','FunctionExpression'].includes(fn?.type)){fail('ELEMENT_SCOPE','element(id, ()=>...) requires declared literal ID and inline callback');return}
   if(seen.has(id.value))fail('DUPLICATE_SCOPE',id.value+' declared more than once');
   seen.set(id.value,fn);scopeNodes.add(fn);
   const e=byId.get(id.value),role=canonical(e.role),calls=callsIn(fn);
   if(e.mode==='reuse'&&!calls.includes(e.api))fail('MISSING_API',e.id+' must call '+e.api+' within its own scope');
   if(e.mode==='new')for(const d of e.dependencies||[]){if(!reg.components[canonical(d)]?.some(a=>calls.includes(a)))fail('MISSING_DEPENDENCY',e.id+' must reuse '+d)}
   if(role==='title_plate'&&calls.some(a=>['rect','poly','circ','angularPlate'].includes(a)&&a!==e.api))fail('DUPLICATE_PLATE',e.id+' draws a second custom plate');
  }
 });
 walk.full(ast,n=>{
  if(n.type==='CallExpression'){
   const f=n.callee;
   if(f.type==='Identifier'&&f.name==='semantic'){const arg=n.arguments[0];if(arg?.type==='Literal'&&!validIcon(arg.value))fail('ICON_SEMANTIC','Unknown semantic icon: '+String(arg.value));}
   if(f.type==='MemberExpression'&&f.object.type==='Identifier'&&f.object.name==='c'){
    const k=f.computed?f.property.value:f.property.name;
    if(['fillText','strokeText','measureText','fillRect','strokeRect','beginPath','lineTo','bezierCurveTo','arc','fill','stroke'].includes(k))fail('RAW_CANVAS','Use runtime wrappers instead of c.'+k+' at '+n.loc.start.line);
   }
   if(f.type==='Identifier'&&(approved.has(f.name)||reg.primitive.includes(f.name))&&!['S','ep','ease','out','mix','clamp','serifMetrics'].includes(f.name)){
    if(!(parents.get(n)||[]).some(p=>scopeNodes.has(p)))fail('UNSCOPED_DRAW',f.name+' must be inside element(id, callback)');
   }
  }
  if(n.type==='FunctionDeclaration'&&n.id&&reserved.has(n.id.name)&&n.id.name!=='drawContent')fail('SHADOW_RUNTIME','Do not redefine '+n.id.name);
  if(n.type==='VariableDeclarator'&&n.id.type==='Identifier'&&reserved.has(n.id.name))fail('SHADOW_RUNTIME','Do not redefine '+n.id.name);
  if(n.type==='AssignmentExpression'&&n.left.type==='Identifier'&&reserved.has(n.left.name))fail('MUTATE_RUNTIME','Do not assign '+n.left.name);
  if(n.type==='Literal'&&typeof n.value==='string'&&/^#[0-9a-f]{3,8}$/i.test(n.value))fail('RAW_COLOR','Use TOKENS.colors instead of '+n.value);
 });
 for(const id of ids)if(!seen.has(id))fail('MISSING_SCOPE',id+' is planned but not implemented');
 return {status:issues.length?'BLOCK':review.length?'REVIEW':'PASS',issues,review,source_sha256:digest(source),plan_sha256:digest(JSON.stringify(plan)),job_sha256:digest(JSON.stringify(job))};
}
module.exports={check};
if(require.main===module){
 try{
  const mode=process.argv[2],project=path.resolve(process.argv[3]||'.');
  if(!['plan','code'].includes(mode))throw Error('Usage: node scripts/gate.cjs plan|code PROJECT');
  const job=JSON.parse(fs.readFileSync(path.join(project,'job.json'),'utf8'));
  const plan=JSON.parse(fs.readFileSync(path.join(project,'component-plan.json'),'utf8'));
  const source=mode==='code'?fs.readFileSync(path.join(project,'content.js'),'utf8'):'';
  const r=check(job,source,plan,mode);console.log(JSON.stringify(r,null,2));process.exitCode=r.status==='BLOCK'?1:0;
 }catch(e){console.error(JSON.stringify({status:'BLOCK',issues:[{code:'INPUT',msg:e.message}]}));process.exitCode=1}
}
