const assert=require('node:assert/strict'),{check}=require('./gate.cjs');
const job={style:'geometry-plates'};
const reuse={elements:[{id:'p',role:'title_plate',mode:'reuse',api:'drawQuadPlate'}]};
const novel={elements:[{id:'input',role:'input_field',mode:'new',reason:'No existing input field',dependencies:['title_plate','text']}]};
const cases=[
 ['reuse',reuse,"function drawContent(t){element('p',()=>drawQuadPlate(0,0,100,50))}",'PASS'],
 ['missing reuse',reuse,"function drawContent(t){element('p',()=>rect(0,0,100,50,paper))}",'BLOCK'],
 ['dummy reuse plus duplicate',reuse,"function drawContent(t){element('p',()=>{drawQuadPlate(0,0,100,50);poly([],paper)})}",'BLOCK'],
 ['new component',novel,"function drawContent(t){element('input',()=>{drawQuadPlate(0,0,100,50);text('a',10,10,20)})}",'REVIEW'],
 ['new missing dependency',novel,"function drawContent(t){element('input',()=>text('a',10,10,12))}",'BLOCK'],
 ['wrong profile',reuse,"function drawContent(t){element('p',()=>drawQuadPlate(0,0,100,50))}",'BLOCK',{style:'v12'}],
 ['unscoped',reuse,"function drawContent(t){element('p',()=>drawQuadPlate(0,0,100,50));rect(0,0,50,20,paper)}",'BLOCK'],
 ['raw colors',reuse,"function drawContent(t){element('p',()=>drawQuadPlate(0,0,100,50,{colors:{face:'#ff0000'}}))}",'BLOCK'],
 ['raw text',reuse,"function drawContent(t){element('p',()=>{drawQuadPlate(0,0,100,50);c.fillText('a',0,0)})}",'BLOCK'],
 ['shadow',reuse,"function drawQuadPlate(){} function drawContent(t){element('p',()=>drawQuadPlate())}",'BLOCK']
];
for(const [name,plan,source,want,j] of cases){const got=check(j||job,source,plan);assert.equal(got.status,want,name+JSON.stringify(got));console.log('PASS '+name)}
assert.equal(check(job,'',{elements:[{id:'p',role:'text_background',mode:'new',reason:'custom',dependencies:[]}]},'plan').status,'BLOCK');
console.log('PASS planning alias reuse');

const iconPlan={elements:[{id:'g',role:'semantic_icon',mode:'reuse',api:'semantic'}]};
assert.equal(check({...job,chapters:[{zh:'查找',icon:'nonsense'}]},'',iconPlan,'plan').status,'BLOCK');
assert.equal(check({...job,chapters:[{zh:'查找',icon:'search'}]},'',iconPlan,'plan').status,'PASS');
assert.equal(check(job,"function drawContent(t){element('g',()=>semantic('wrong',0,0))}",iconPlan).status,'BLOCK');
assert.equal(check(job,"function drawContent(t){element('g',()=>semantic('search',0,0))}",iconPlan).status,'PASS');
console.log('PASS icon semantics in plan and code');

// Title plate limits: chapter titles <= maxChars and literal plate width <= maxWidthRatio x height.
const token=JSON.parse(require('node:fs').readFileSync(require('node:path').join(__dirname,'../brand/theoryu.tokens.json'),'utf8')).geometry.titlePlate;
const plateJob=zh=>({style:'geometry-plates',chapters:[{start:0,en:'TITLE',zh,icon:null,wave:[0,0,0,0,1,0,0]}]});
assert.equal(check(plateJob('字'.repeat(token.maxChars)),'',reuse,'plan').status,'PASS','title at maxChars must pass');
const longTitle=check(plateJob('字'.repeat(token.maxChars+1)),'',reuse,'plan');
assert.equal(longTitle.status,'BLOCK');assert(longTitle.issues.some(i=>i.code==='TITLE_PLATE'),'overlong title must be blocked');
const widePlate=check(job,"function drawContent(t){element('p',()=>drawQuadPlate(0,0,"+(token.maxWidthRatio*100+1)+",100))}",reuse);
assert.equal(widePlate.status,'BLOCK');assert(widePlate.issues.some(i=>i.code==='TITLE_PLATE_WIDTH'),'overwide plate must be blocked');
assert.equal(check(job,"function drawContent(t){element('p',()=>drawQuadPlate(0,0,"+(token.maxWidthRatio*100)+",100))}",reuse).status,'PASS','plate at maxWidthRatio must pass');
console.log('PASS title plate width and character limits');

// Typography gate: minimum font size, per-line characters and chapter EN title length.
const typeGate=JSON.parse(require('node:fs').readFileSync(require('node:path').join(__dirname,'../brand/theoryu.tokens.json'),'utf8')).typography.gate;
for(const key of ['minFontPx','maxCharsPerLine','maxCharsPerFrame','maxTextRunsPerFrame'])assert(Number.isFinite(typeGate[key])&&typeGate[key]>=1,'typography.gate missing '+key);
const smallFont=check(job,"function drawContent(t){element('p',()=>{drawQuadPlate(0,0,100,50);text('短',10,10,"+(typeGate.minFontPx-1)+")})}",reuse);
assert.equal(smallFont.status,'BLOCK');assert(smallFont.issues.some(i=>i.code==='TEXT_MIN_SIZE'),'text below minFontPx must be blocked');
assert.equal(check(job,"function drawContent(t){element('p',()=>{drawQuadPlate(0,0,100,50);text('短',10,10,"+typeGate.minFontPx+")})}",reuse).status,'PASS','text at minFontPx must pass');
const longLine=check(job,"function drawContent(t){element('p',()=>{drawQuadPlate(0,0,100,50);text('"+'字'.repeat(typeGate.maxCharsPerLine+1)+"',10,10,20)})}",reuse);
assert.equal(longLine.status,'BLOCK');assert(longLine.issues.some(i=>i.code==='TEXT_LINE_LENGTH'),'text line beyond maxCharsPerLine must be blocked');
const longEn=check({...job,chapters:[{start:0,en:'X'.repeat(typeGate.maxCharsPerLine+1),zh:'标题',icon:null,wave:[0,0,0,0,1,0,0]}]},'',reuse,'plan');
assert.equal(longEn.status,'BLOCK');assert(longEn.issues.some(i=>i.code==='TEXT_LINE_LENGTH'),'overlong chapter EN title must be blocked');
assert.equal(check({...job,chapters:[{start:0,en:'X'.repeat(typeGate.maxCharsPerLine),zh:'标题',icon:null,wave:[0,0,0,0,1,0,0]}]},'',reuse,'plan').status,'PASS','chapter EN title at maxCharsPerLine must pass');
console.log('PASS typography gate: min font size and text density');
