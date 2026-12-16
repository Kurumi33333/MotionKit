const assert=require('node:assert/strict'),{check}=require('./gate.cjs');
const job={style:'geometry-plates'};
const reuse={elements:[{id:'p',role:'title_plate',mode:'reuse',api:'drawQuadPlate'}]};
const novel={elements:[{id:'input',role:'input_field',mode:'new',reason:'No existing input field',dependencies:['title_plate','text']}]};
const cases=[
 ['reuse',reuse,"function drawContent(t){element('p',()=>drawQuadPlate(0,0,100,50))}",'PASS'],
 ['missing reuse',reuse,"function drawContent(t){element('p',()=>rect(0,0,100,50,paper))}",'BLOCK'],
 ['dummy reuse plus duplicate',reuse,"function drawContent(t){element('p',()=>{drawQuadPlate(0,0,100,50);poly([],paper)})}",'BLOCK'],
 ['new component',novel,"function drawContent(t){element('input',()=>{drawQuadPlate(0,0,100,50);text('a',10,10,12)})}",'REVIEW'],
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
assert.equal(check({...job,chapters:[{icon:'nonsense'}]},'',iconPlan,'plan').status,'BLOCK');
assert.equal(check({...job,chapters:[{icon:'search'}]},'',iconPlan,'plan').status,'PASS');
assert.equal(check(job,"function drawContent(t){element('g',()=>semantic('wrong',0,0))}",iconPlan).status,'BLOCK');
assert.equal(check(job,"function drawContent(t){element('g',()=>semantic('search',0,0))}",iconPlan).status,'PASS');
console.log('PASS icon semantics in plan and code');
