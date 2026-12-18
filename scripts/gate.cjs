#!/usr/bin/env node
// Static planning + scoped implementation checks. Acorn parses JS, not regex.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const acorn=require('acorn'),walk=require('acorn-walk');
const {auditRuntime:auditAsciiRuntime}=require('./ascii-density-gate.cjs');
const root=path.resolve(__dirname,'..');
const reg=JSON.parse(fs.readFileSync(path.join(root,'component-registry.json'),'utf8'));
const manifest=JSON.parse(fs.readFileSync(path.join(root,'brand/theoryu.tokens.json'),'utf8'));
const titlePlate=manifest.geometry&&manifest.geometry.titlePlate;
const validIcon=value=>reg.semantic_icons.some(item=>value===item.id||value===item.name);
const digest=s=>crypto.createHash('sha256').update(s).digest('hex');
function literalNumber(node){
 if(!node)return null;
 if(node.type==='Literal'&&typeof node.value==='number')return node.value;
 if(node.type==='UnaryExpression'&&node.operator==='-'&&node.argument.type==='Literal'&&typeof node.argument.value==='number')return -node.argument.value;
 return null;
}
function check(job,source,plan,mode='code'){
 const issues=[],review=[],fail=(code,msg)=>issues.push({code,msg});
 if(!titlePlate||!Number.isInteger(titlePlate.maxChars)||titlePlate.maxChars<1||!(typeof titlePlate.maxWidthRatio==='number'&&titlePlate.maxWidthRatio>=1)){
  fail('TITLE_PLATE_TOKEN','geometry.titlePlate limits missing or invalid in brand/theoryu.tokens.json');
  return {status:'BLOCK',issues,review};
 }
 const asciiReport=auditAsciiRuntime();
 for(const item of asciiReport.issues)fail('ASCII_DENSITY_GATE',item.message||item.code);
 const typoGate=manifest.typography&&manifest.typography.gate;
 if(!typoGate||!['minFontPx','maxCharsPerLine','maxCharsPerFrame','maxTextRunsPerFrame'].every(k=>Number.isFinite(typoGate[k])&&typoGate[k]>=1)){
  fail('TYPOGRAPHY_GATE_TOKEN','typography.gate limits missing or invalid in brand/theoryu.tokens.json');
  return {status:'BLOCK',issues,review};
 }
 if(typoGate.maxTextRunsPerFrame<1||typoGate.maxCharsPerFrame<1)fail('TYPOGRAPHY_GATE_TOKEN','typography.gate density limits must be positive');
 if(typoGate.minFontPx>19)fail('TYPOGRAPHY_GATE_TOKEN','small() draws at 19px, so typography.gate.minFontPx cannot exceed 19');
 for(const chapter of job.chapters||[]){
  if(chapter.icon!=null&&!validIcon(chapter.icon))fail('ICON_SEMANTIC','Unknown chapter icon: '+String(chapter.icon));
  const zh=typeof chapter.zh==='string'?chapter.zh:'';
  const count=Array.from(zh).length;
  if(!zh.trim())fail('TITLE_PLATE','Chapter title text is required');
  else if(count>titlePlate.maxChars)fail('TITLE_PLATE','Chapter title "'+zh+'" is '+count+' chars (max '+titlePlate.maxChars+')');
  const en=typeof chapter.en==='string'?chapter.en:'';
  if(en&&Array.from(en).length>typoGate.maxCharsPerLine)fail('TEXT_LINE_LENGTH','Chapter title "'+en+'" is '+Array.from(en).length+' chars (max '+typoGate.maxCharsPerLine+')');
 }
 const canonical=x=>reg.aliases[x]||x;
 if(!plan||!Array.isArray(plan.elements)||!plan.elements.length){fail('PLAN_REQUIRED','Create component-plan.json with elements before writing code');return {status:'BLOCK',issues,review}}
 const ids=new Set(),byId=new Map();
 for(const e of plan.elements){
  if(!e||typeof e.id!=='string'||!e.id||ids.has(e.id)){fail('ELEMENT_ID','Each element needs a unique id');continue}
  ids.add(e.id);byId.set(e.id,e);
  if(typeof e.role!=='string'||!e.role.trim()){fail('ROLE_REQUIRED',e.id+': role must be a registered role name, a registered alias, or a new role declared mode:"new"');continue}
  const role=canonical(e.role),known=Object.hasOwn(reg.components,role);
  if(known){
   if(e.mode!=='reuse'||!reg.components[role].includes(e.api))fail('REUSE_REQUIRED',e.id+': '+role+' must use '+reg.components[role].join(' / '));
  }else{
   if(e.mode!=='new'||typeof e.reason!=='string'||!e.reason.trim()||!Array.isArray(e.dependencies))fail('NOVELTY_DECLARATION',e.id+': declare new capability, reason and dependencies');
   if(e.mode==='new'&&e.onboarding!=='prototype-only')fail('ONBOARDING_DECLARATION',e.id+': role "'+e.role+'" is not in component-registry.json. Pick one: (a) declare onboarding:"prototype-only" for a project-local prototype that never enters the shared library; (b) register the role in the library (runtime function, component-registry.json components + library, preview DEMOS demo, unregistered-function rule, npm run relock, version bump) and plan it as mode:"reuse" with its API; (c) reuse an existing role');
   if(e.mode==='new'&&e.onboarding==='prototype-only'&&typeof e.reason==='string'&&e.reason.trim()&&Array.isArray(e.dependencies))review.push({id:e.id,role:e.role,reason:e.reason,onboarding:'prototype-only',library:false});
   for(const d of e.dependencies||[]){if(!reg.components[canonical(d)])fail('UNKNOWN_DEPENDENCY',e.id+': '+d)}
  }
 }
 if(job.style!=='geometry-plates')fail('PROFILE','New projects must use geometry-plates');
 const onboarding=review.map(r=>({id:r.id,role:r.role,action:r.onboarding,library:false,hint:'project-local prototype; not collected on the shelf; register it in the shared library (runtime function + component-registry.json components/library + preview DEMOS demo + unregistered-function rule + relock + version bump) before another work can reuse it'}));
 if(mode==='plan')return {status:issues.length?'BLOCK':review.length?'REVIEW':'PASS',issues,review,onboarding};
 let ast;try{ast=acorn.parse(source,{ecmaVersion:'latest',sourceType:'script',locations:true})}catch(e){fail('PARSE',e.message);return {status:'BLOCK',issues,review,onboarding}}
 const approved=new Set(Object.values(reg.components).flat()),seen=new Map(),scopeNodes=new Set(),parents=new Map();
 const TEXT_API={text:{str:0,size:3},en:{str:0,size:3},small:{str:0,size:null},steppedEn:{str:0,size:3},steppedCN:{str:0,size:3},plateCN:{str:0,size:3},pillessTag:{str:0,size:null}};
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
   if(f.type==='Identifier'&&Object.hasOwn(TEXT_API,f.name)){
    const line=n.loc.start.line,spec=TEXT_API[f.name],strArg=n.arguments[spec.str];
    if(strArg&&strArg.type==='Literal'&&typeof strArg.value==='string'){
     const len=Array.from(strArg.value).length;
     if(len>typoGate.maxCharsPerLine)fail('TEXT_LINE_LENGTH',f.name+' text "'+strArg.value+'" is '+len+' chars (max '+typoGate.maxCharsPerLine+') at '+line);
    }
    if(spec.size!=null){const sz=literalNumber(n.arguments[spec.size]);if(sz!=null&&sz<typoGate.minFontPx)fail('TEXT_MIN_SIZE',f.name+' font size '+sz+' < '+typoGate.minFontPx+' at '+line);}
    if(f.name==='pillessTag'){const opt=n.arguments[2];if(opt&&opt.type==='ObjectExpression')for(const p of opt.properties){if(p.type==='Property'&&((p.key.type==='Identifier'&&p.key.name==='size')||(p.key.type==='Literal'&&p.key.value==='size'))){const sz=literalNumber(p.value);if(sz!=null&&sz<typoGate.minFontPx)fail('TEXT_MIN_SIZE','pillessTag font size '+sz+' < '+typoGate.minFontPx+' at '+line)}}}
   }
   if(f.type==='Identifier'&&f.name==='drawQuadPlate'){
    const w=literalNumber(n.arguments[2]),h=literalNumber(n.arguments[3]);
    if(w!=null&&h!=null&&h>0&&w>h*titlePlate.maxWidthRatio)fail('TITLE_PLATE_WIDTH','Title plate '+w+'x'+h+' exceeds '+titlePlate.maxWidthRatio+':1 width limit');
   }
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
 return {status:issues.length?'BLOCK':review.length?'REVIEW':'PASS',issues,review,onboarding,source_sha256:digest(source),plan_sha256:digest(JSON.stringify(plan)),job_sha256:digest(JSON.stringify(job))};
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
