#!/usr/bin/env node
/** Generate exact-slice CSS variants for the two native public readings.
 * Run after changing an original stylesheet; --check rejects stale outputs.
 */
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
// Conservative native-page CSS filter.
// Preserve every retained character and every layer/at-rule. A malformed
// sheet is retained in full instead of being silently reserialized.
function stripTrivia(s){let i=0;while(i<s.length){if(/\s/.test(s[i])){i++;continue;}if(s.startsWith('/*',i)){let end=s.indexOf('*/',i+2);if(end<0)return i;i=end+2;continue;}break;}return i;}
function topMask(s){
  let out='',p=0,b=0,q='',esc=false;
  for(let i=0;i<s.length;i++){
    const c=s[i],n=s[i+1];
    if(q){out+='\x01';if(esc)esc=false;else if(c==='\\')esc=true;else if(c===q)q='';continue;}
    if(c==='/'&&n==='*')return null; // comments inside selectors are conservatively retained
    if(c==='\\')return null; // selectors with escapes are deliberately not pruned
    if(c==='"'||c==="'"){q=c;out+='\x01';continue;}
    if(c==='('){p++;out+='\x01';continue;}
    if(c===')'){if(--p<0)return null;out+='\x01';continue;}
    if(c==='['){b++;out+='\x01';continue;}
    if(c===']'){if(--b<0)return null;out+='\x01';continue;}
    out+=(p||b)?'\x01':c;
  }
  return p||b||q?null:out;
}
function irrelevantSelector(group,active){
  const g=group.trim();
  if(!g||g.includes('\\'))return false;
  // A positive exact root-route guard cannot match the active native page.
  const positive=g.match(/^html\s*\[\s*data-aqr\s*=\s*(?:"([a-z0-9-]+)"|'([a-z0-9-]+)'|([a-z0-9-]+))\s*\]/i);
  if(positive&&((positive[1]||positive[2]||positive[3])!==active))return true;
  const mask=topMask(g);if(mask===null||/[+~|]/.test(mask))return false;
  const other=new Set(['home','chart','matrix','lifepath','astro-maps','signs','sky','year2027','compat','lifepath-compat','matrix-compat','matrix-child','karmic','gk','tol','quick','saju','kigaku','ziwei','vedic-match']);
  // Require a child/descendant combinator after the other-panel compound.
  for(const m of mask.matchAll(/#([a-z0-9_-]+)(?![a-z0-9_-])/gi)){
    const id=m[1];if(id===active||!other.has(id))continue;
    const tail=mask.slice(m.index+m[0].length);
    if(/>[^\s]/.test(tail.replace(/\s+/g,''))||/\s+\S/.test(tail.trimEnd()))return true;
  }
  return false;
}
function dropRule(prelude,active){
  const mask=topMask(prelude);if(mask===null)return false;
  let start=0,groups=[];
  for(let i=0;i<mask.length;i++)if(mask[i]===','){groups.push(prelude.slice(start,i));start=i+1;}
  groups.push(prelude.slice(start));
  return groups.length>0&&groups.every(g=>irrelevantSelector(g,active));
}
function ruleParts(s){
  // Split only top-level statements. Opaque nested blocks and all escape,
  // comment, and quoted-string contents are scanned without rewriting.
  const parts=[];let start=0,blockStart=-1,brace=0,paren=0,bracket=0,q='',esc=false;
  for(let i=0;i<s.length;i++){
    const c=s[i],n=s[i+1];
    if(q){if(esc)esc=false;else if(c==='\\')esc=true;else if(c===q)q='';continue;}
    if(c==='/'&&n==='*'){const end=s.indexOf('*/',i+2);if(end<0)return null;i=end+1;continue;}
    if(c==='\\'){i++;continue;}
    if(c==='"'||c==="'"){q=c;continue;}
    if(c==='('){paren++;continue;}if(c===')'){if(--paren<0)return null;continue;}
    if(c==='['){bracket++;continue;}if(c===']'){if(--bracket<0)return null;continue;}
    if(paren||bracket)continue;
    if(c==='{'){if(brace++===0)blockStart=i;continue;}
    if(c==='}'){if(--brace<0)return null;if(brace===0){parts.push({start,end:i+1,open:blockStart,close:i});start=i+1;blockStart=-1;}continue;}
    if(c===';'&&brace===0){parts.push({start,end:i+1,open:-1,close:-1});start=i+1;}
  }
  if(q||brace||paren||bracket)return null;
  if(start<s.length)parts.push({start,end:s.length,open:-1,close:-1});
  return parts;
}
function trimPublicCss(text,active,depth=0){
  if(depth>20)return text;
  const parts=ruleParts(text);if(!parts)return text;
  let out='';
  for(const p of parts){
    const raw=text.slice(p.start,p.end);
    if(p.open<0){out+=raw;continue;}
    const pre=text.slice(p.start,p.open),trivia=stripTrivia(pre),selector=pre.slice(trivia).trim();
    if(!selector){out+=raw;continue;}
    if(selector.startsWith('@')){
      // Do not filter @scope / @keyframes / @font-face / opaque at-rules:
      // their selector context is not the top-level document.
      if(/^@(media|supports|layer|container|starting-style)\b/i.test(selector)){
        const children=trimPublicCss(text.slice(p.open+1,p.close),active,depth+1);
        // Keep even an empty layer declaration to preserve cascade order.
        out+=text.slice(p.start,p.open+1)+children+'}';
      }else out+=raw;
    }else if(!text.slice(p.open+1,p.close).includes('&')&&dropRule(selector,active))out+=pre.slice(0,trivia);
    else out+=raw;
  }
  return out;
}

export {trimPublicCss};
const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
export const SOURCES=[
  "assets/css/aq-bundle-1-37dac89bcd.css",
  "assets/css/aq-bundle-2-eeba0065cc.css",
  "assets/css/aq-bundle-3-5e3b81ca14.css",
  "assets/css/aq-bundle-4-187d4d53aa.css",
  "home-final-embedded.css"
];
const hash=bytes=>createHash('sha256').update(bytes).digest('hex');
export function generate(root=ROOT,check=false){
 const manifest={schema:1, routes:{'daily-horoscope':[], 'live-sky':[]}};
 function emit(relative,contents){
   const file=path.join(root,relative);
   const bytes=Buffer.from(contents,'utf8');
   if(check){if(!fs.existsSync(file)||!fs.readFileSync(file).equals(bytes))throw Error(relative+' is stale; run node scripts/build-public-route-css.mjs');}
   else fs.writeFileSync(file,bytes);
 }
 for(const source of SOURCES){
   const raw=fs.readFileSync(path.join(root,source),'utf8');
   const variant=trimPublicCss(raw,'signs');
   const shared=source==='home-final-embedded.css';
   if(shared&&variant!==trimPublicCss(raw,'sky'))throw Error('Shared root stylesheet now differs between public routes; review scope');
   if(variant.length>=raw.length)throw Error('No conservative savings: '+source);
   const output=shared?'home-final-public-route.css':source.replace(/\.css$/,'-forecast-route.css');
   emit(output,variant);
   const entry={source,output,sourceSha256:hash(raw),sha256:hash(variant)};
   manifest.routes['daily-horoscope'].push(entry);
   if(shared)manifest.routes['live-sky'].push(entry);
   console.log(source+': '+Buffer.byteLength(raw)+' -> '+Buffer.byteLength(variant)+' bytes');
 }
 emit('assets/data/public-route-css-manifest.json',JSON.stringify(manifest,null,2)+'\n');
 return manifest;
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url))generate(ROOT,process.argv.includes('--check'));
