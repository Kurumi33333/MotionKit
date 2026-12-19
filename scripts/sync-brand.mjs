import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { createHash } from "node:crypto";
import { dirname, resolve, join } from "node:path";
import { fileURLToPath } from "node:url";
const root=resolve(dirname(fileURLToPath(import.meta.url)),".."),args=process.argv.slice(2),sourceAt=args.indexOf("--source"),manifestAt=args.indexOf("--manifest");
const pkg=JSON.parse(readFileSync(join(root,"package.json"),"utf8"));
let manifest;
if(sourceAt>=0){throw Error("External brand sync retired; edit the local canonical manifest.")}
else if(manifestAt>=0){manifest=JSON.parse(readFileSync(resolve(args[manifestAt+1]),"utf8"))}
else{manifest=JSON.parse(readFileSync(join(root,"brand/theoryu.tokens.json"),"utf8"))}
const required=["cyan","cobalt","ultramarine","frost"];
if(manifest.schemaVersion!=="1.0.0"||manifest.brand!=="theoryu."||Object.keys(manifest.pigments).join(",")!==required.join(",")||Object.values(manifest.pigments).some(v=>!/^#[0-9A-F]{6}$/.test(v)))throw Error("Invalid theoryu brand manifest.");
if(!manifest.roles?.type||!manifest.motion?.rhythm||!manifest.motion?.spring||!manifest.geometry?.topology||!manifest.typography?.fontAssets?.regular?.sha256)throw Error("Incomplete brand manifest.");
for(const key of ["spring","promptSpring"]){const curve=manifest.motion[key];if(!curve||!["stiffness","damping","mass"].every(k=>Number.isFinite(curve[k])&&curve[k]>0))throw Error("Invalid motion."+key+" curve: stiffness, damping and mass must be positive finite numbers.");}
const plate=manifest.geometry.titlePlate;
if(!plate||!Number.isInteger(plate.maxChars)||plate.maxChars<1||!(typeof plate.maxWidthRatio==="number"&&plate.maxWidthRatio>=1))throw Error("Invalid geometry.titlePlate limits.");
const typeGate=manifest.typography?.gate;
if(!typeGate||!["minFontPx","maxCharsPerLine","maxCharsPerFrame","maxTextRunsPerFrame"].every(k=>Number.isFinite(typeGate[k])&&typeGate[k]>=1))throw Error("Invalid typography.gate limits: minFontPx, maxCharsPerLine, maxCharsPerFrame, maxTextRunsPerFrame are required.");
const semantics=manifest.colorSemantics;
if(!semantics||!semantics.tiers||!semantics.aliases)throw Error("Missing colorSemantics in brand manifest.");
const nonColor=new Set(["type","shape-cut","shape-tab","focus-width","hit","display"]);
const colorRoles=Object.keys(manifest.roles).filter(k=>!nonColor.has(k)&&!/^(text|leading|motion|ease)-/.test(k));
const classified=[];
for(const [tier,spec] of Object.entries(semantics.tiers)){
  if(!spec.job||!Array.isArray(spec.roles)||!spec.roles.length)throw Error("colorSemantics tier incomplete: "+tier);
  for(const role of spec.roles){
    if(!(role in manifest.roles))throw Error("colorSemantics "+tier+" references unknown role: "+role);
    if(classified.includes(role))throw Error("colorSemantics role assigned twice: "+role);
    classified.push(role);
  }
}
const unclassified=colorRoles.filter(role=>!classified.includes(role));
if(unclassified.length)throw Error("colorSemantics leaves roles unclassified: "+unclassified.join(", "));
if(classified.length!==colorRoles.length)throw Error("colorSemantics classifies non-color roles");
for(const [name,value] of Object.entries(semantics.aliases)){
  const match=/^var\(--((?:brand-)?[a-z-]+)\)$/.exec(value);
  const base=match&&match[1];
  const ok=base&&(base.startsWith("brand-")?base.slice(6) in manifest.pigments:base in manifest.roles);
  if(!ok)throw Error("colorSemantics alias "+name+" must reference a brand pigment or role");
}
if(semantics.tiers.canvas.roles[0]!=="depth")throw Error("colorSemantics: depth must own the canvas tier");
if(!semantics.tiers.accent.roles.includes("surface"))throw Error("colorSemantics: surface must be an accent, never a canvas");
const p=manifest.pigments,mix=(a,b,r)=>{const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),x=rgb(a),y=rgb(b);return "#"+x.map((v,i)=>Math.round(v*r+y[i]*(1-r)).toString(16).padStart(2,"0")).join("").toUpperCase()},rgba=(h,a)=>"rgba("+[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)).join(",")+","+a+")";
const strong=mix(p.cobalt,p.ultramarine,.4),surface=mix(p.cyan,p.cobalt,.85),pale=mix(p.cyan,p.cobalt,.64),quiet=mix(p.ultramarine,p.cobalt,.89),mid=mix(p.cyan,p.cobalt,.26),dim=mix(p.frost,p.cobalt,.91),face=mix(p.cobalt,p.ultramarine,.26),cut=mix(p.cyan,p.cobalt,.53),edge=mix(p.cyan,p.cobalt,.73);
const colors={ink:p.ultramarine,paper:p.frost,blue:p.cobalt,aqua:p.cyan,dim,white:p.frost,stage:p.ultramarine,surface,pale,depth:p.ultramarine,quiet,cobaltStrong:strong,oceanMid:mid,onDepthQuiet:dim,hoverOnDepth:mix(p.cobalt,p.ultramarine,.67),plateStock:strong,plateFace:face,plateCut:cut,plateSignal:p.cyan,edgeIce:p.frost,edgeBlue:edge,line:rgba(p.ultramarine,.64),lineDepth:rgba(p.cyan,.53),inkShadow:rgba(p.ultramarine,.63),heatSurface:mix(p.cyan,p.cobalt,.92),heatForeground:p.ultramarine,heatMuted:quiet,heatBorder:rgba(p.ultramarine,.64),waves:[p.ultramarine,strong,p.cobalt,mid,surface],waveLines:[edge,p.frost],footerLine:rgba(p.ultramarine,.64)};
const previous=JSON.parse(readFileSync(join(root,"runtime/tokens.json"),"utf8")),tokens={version:pkg.version,brand:manifest,canvas:previous.canvas,colors,fonts:{display:manifest.typography.family,cnSerif:manifest.typography.family,mode:"vector-outlines",weights:[400,700],source:manifest.typography.fontAssets},motion:{...previous.motion,rhythm:manifest.motion.rhythm,spring:manifest.motion.spring,promptSpring:manifest.motion.promptSpring,gsapEase:manifest.motion.gsapEase}};for(const k of ["exitEase","settleEase","waterEase"])delete tokens.motion[k];
const css=["/* Generated from local brand/theoryu.tokens.json. */",'@font-face{font-family:"Fusion Pixel 12px Mono zh-Hans";src:url("../brand/fonts/fusion-pixel-12px-monospaced-zh_hans.ttf") format("truetype");font-weight:400;font-display:swap}','@font-face{font-family:"Fusion Pixel 12px Mono zh-Hans";src:url("../brand/fonts/fusion-pixel-12px-monospaced-zh_hans.ttf") format("truetype");font-weight:700;font-display:swap}',":root{",...Object.entries(p).map(([k,v])=>"--brand-"+k+":"+v+";"),...Object.entries(manifest.roles).map(([k,v])=>"--"+k+":"+v+";"),...Object.entries(manifest.colorSemantics.aliases).map(([k,v])=>"--"+k+":"+v+";"),"--page:"+manifest.layout.page+";--page-max:1320px;--page-gutter:50px;--mono:var(--type);--sans:var(--type);--heading:var(--display);","}"].join("\n");
const write=(path,content)=>{const dest=join(root,path);mkdirSync(dirname(dest),{recursive:true});writeFileSync(dest,content)};
write("brand/theoryu.tokens.json",JSON.stringify(manifest,null,2)+"\n");write("brand/theoryu.css",css+"\n");write("runtime/tokens.json",JSON.stringify(tokens,null,2)+"\n");write("runtime/tokens.js","window.TOKENS="+JSON.stringify(tokens)+";\n");
const lock=JSON.parse(readFileSync(join(root,"style-lock.json"),"utf8"));
for(const path of ["brand/theoryu.tokens.json","brand/theoryu.css","runtime/tokens.json","runtime/tokens.js"])lock.sha256[path]=createHash("sha256").update(readFileSync(join(root,path))).digest("hex");
lock.version=pkg.version;write("style-lock.json",JSON.stringify(lock,null,2)+"\n");
console.log("Synced theoryu brand revision "+manifest.source.revision);
