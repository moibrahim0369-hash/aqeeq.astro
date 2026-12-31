#!/usr/bin/env node
/** Forecast-only runtime cut at the same tested calculator module boundaries
 * as the existing Sky variant; preserve the native shared-runtime guards.
 * This intentionally leaves the retained source text unchanged (no rewrites
 * of calculation functions). Native calculators use the complete runtime. */
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
const SKIP=new Set(["age-map","matrix-authored-completion","matrix-additions","matrix-loader","matrix-report-map","matrix-method-adapter","numerology-matrix","matrix-modes","matrix-sheet","lifepath-sheet","chart-sheet","vedic-pratyantar","vedic-ashtakavarga","vedic-shadbala","vedic-varshaphala","vedic-hub","astro-result-view","year2027-core","year2027-checkout","year2027-reading-model","year2027-export","year2027","natal-view","natal-dashboard","interpretation-library","life-path-view","lp-accordion","lifepath-chapters","compat-polish","compat-ui","matrix-ui","lp-knowledge","lifepath-modes"]);
const PATCHES={"you-page":[["function loadTexts() {","function loadTexts() {\n    if(window.AqNativeRoute&&!/^#for-you(?:$|[/?])/.test(location.hash))return;"]],"you-tab":[["function loadAll() {","function loadAll() {\n    if(window.AqNativeRoute&&!/^#for-you(?:$|[/?])/.test(location.hash))return;"]],"vedic-narratives":[["function prefetch(){","function prefetch(){ if(window.AqNativeRoute&&!/^#astro-maps\\/sidereal(?:$|[/?])/.test(location.hash)&&!/^\\/vedic(?:-|\\/)/.test(location.pathname))return;"]],"sky-texts-lazy":[["if (/^#(sky|signs|world)\\b/.test(location.hash)) load();","if (/^#(sky|signs|world|for-you)\\b/.test(location.hash)) load();"],["var go = function () { load(); };","var go = function () { if(!window.AqNativeRoute||/^#(sky|signs|world|for-you)\\b/.test(location.hash))load(); };"],["if (onSigns || !document.documentElement.hasAttribute(\"data-aq-native-performance\")) rerenderSigns();","if (onSigns || (!window.AqNativeRoute&&!document.documentElement.hasAttribute(\"data-aq-native-performance\"))) rerenderSigns();"]]};
function renderForecastRuntime(raw){
 const marks=[...raw.matchAll(/\/\*\s*(?:====\s*)?(assets\/js\/[^*]+?\.js)\s*(?:====)?\s*\*\//g)];
 if(!marks.length)throw Error('Missing runtime module boundaries');
 let out=raw.slice(0,marks[0].index);
 const skipped=new Set(),patched=new Set();
 for(let i=0;i<marks.length;i++){
  const m=marks[i],key=m[1].split('/').at(-1).replace(/\.js$/,'');
  if(SKIP.has(key)){skipped.add(key);continue;}
  let part=raw.slice(m.index,marks[i+1]?.index??raw.length);
  for(const [a,b] of PATCHES[key]??[]){
   if(part.split(a).length!==2)throw Error('Unexpected shared native gate: '+key+' '+a);
   part=part.replace(a,b);patched.add(key);
  }
  out+=part;
 }
 if(skipped.size!==SKIP.size||patched.size!==Object.keys(PATCHES).length)throw Error('Forecast runtime module set changed; review before generation');
 return out;
}

export {renderForecastRuntime};
const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const SOURCE='assets/js/aq-bundle-7-7c0095ea3d.js',OUTPUT='assets/js/aq-native-forecast-runtime.js';
const hash=s=>createHash('sha256').update(s).digest('hex');
export function generateForecastRuntime(root=ROOT,check=false){
 const raw=fs.readFileSync(path.join(root,SOURCE),'utf8'),result=renderForecastRuntime(raw);
 const manifest={schema:1,source:SOURCE,output:OUTPUT,sourceSha256:hash(raw),sha256:hash(result)};
 const entries=[[OUTPUT,result],['assets/data/forecast-route-runtime-manifest.json',JSON.stringify(manifest,null,2)+'\n']];
 for(const [p,s] of entries){
  if(check){if(fs.readFileSync(path.join(root,p),'utf8')!==s)throw Error(p+' stale; run node scripts/build-forecast-route-runtime.mjs');}
  else fs.writeFileSync(path.join(root,p),s);
 }
 console.log('Forecast-only runtime:',Buffer.byteLength(raw),'->',Buffer.byteLength(result),'bytes');
 return manifest;
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url))generateForecastRuntime(ROOT,process.argv.includes('--check'));
