#!/usr/bin/env node
/** Forecast-only runtime cut at the same tested calculator module boundaries
 * as the existing Sky variant; preserve the native shared-runtime guards.
 * Only native loading gates are changed (no rewrites
 * of calculation functions). Native calculators use the complete runtime. */
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
const SKIP=new Set(["age-map","matrix-authored-completion","matrix-additions","matrix-loader","matrix-report-map","matrix-method-adapter","numerology-matrix","matrix-modes","matrix-sheet","lifepath-sheet","chart-sheet","vedic-pratyantar","vedic-ashtakavarga","vedic-shadbala","vedic-varshaphala","vedic-hub","astro-result-view","year2027-core","year2027-checkout","year2027-reading-model","year2027-export","year2027","natal-view","natal-dashboard","interpretation-library","life-path-view","lp-accordion","lifepath-chapters","compat-polish","compat-ui","matrix-ui","lp-knowledge","lifepath-modes"]);
const PATCHES={"you-page":[["function loadTexts() {","function loadTexts() {\n    if(window.AqNativeRoute&&!/^#for-you(?:$|[/?])/.test(location.hash))return;"]],"you-tab":[["function loadAll() {","function loadAll() {\n    if(window.AqNativeRoute&&!/^#for-you(?:$|[/?])/.test(location.hash))return;"]],"vedic-narratives":[["function prefetch(){","function prefetch(){ if(window.AqNativeRoute&&!/^#astro-maps\\/sidereal(?:$|[/?])/.test(location.hash)&&!/^\\/vedic(?:-|\\/)/.test(location.pathname))return;"]],"sky-texts-lazy":[["if (/^#(sky|signs|world)\\b/.test(location.hash)) load();","if (/^#(sky|signs|world|for-you)\\b/.test(location.hash)) load();"],["var go = function () { load(); };","var go = function () { if(!window.AqNativeRoute||/^#(sky|signs|world|for-you)\\b/.test(location.hash))load(); };"],["if (onSigns || !document.documentElement.hasAttribute(\"data-aq-native-performance\")) rerenderSigns();","if (onSigns || (!window.AqNativeRoute&&!document.documentElement.hasAttribute(\"data-aq-native-performance\"))) rerenderSigns();"]],"home-notes3":[["if(document.documentElement.hasAttribute('data-aq-native-performance') && location.hash!=='#home')return;","if(location.hash!=='#home')return;"]],"home-featured-v2":[["if(document.documentElement.hasAttribute('data-aq-native-performance')&&location.hash!=='#home')return;","if(location.hash!=='#home')return;"]],"account-bar":[["if (!document.documentElement.matches('[data-aq-native-performance]') || user) loadBellArticles();","if (user) loadBellArticles();"]],"home-v2":[["if (stableHome || document.documentElement.hasAttribute('data-aq-native-performance')) {","if (stableHome || window.AqNativeRoute || document.documentElement.hasAttribute('data-aq-native-performance')) {"],["if (!document.documentElement.hasAttribute('data-aq-native-performance')) document.addEventListener('aq:home-forecast-ready', idle, { once:true });","if (!window.AqNativeRoute && !document.documentElement.hasAttribute('data-aq-native-performance')) document.addEventListener('aq:home-forecast-ready', idle, { once:true });"]],"featured-content":[["if (document.documentElement.matches('[data-aq-native-performance]')) {","if (window.AqNativeRoute || document.documentElement.matches('[data-aq-native-performance]')) {"]],"karmic-checkout":[["if(!document.documentElement.hasAttribute('data-aq-native-performance')&&!document.documentElement.hasAttribute('data-aq-home-stable')&&t&&two&&document.getElementById('aqh-row2'))window.AQ_FC()","if(!window.AqNativeRoute&&!document.documentElement.hasAttribute('data-aq-native-performance')&&!document.documentElement.hasAttribute('data-aq-home-stable')&&t&&two&&document.getElementById('aqh-row2'))window.AQ_FC()"]]};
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
// On this canonical reader Home always opens its own document. The
// independently mounted Home banner and article carousels must not run.
const SKIP9=new Set(['home-signs-banner','home-transits-card','home-rotate-articles']);
export function renderForecastRuntime9(raw){
 const marks=[...raw.matchAll(/\/\*\s*(?:====\s*)?(assets\/js\/[^*]+?\.js)\s*(?:====)?\s*\*\//g)];
 if(!marks.length)throw Error('Missing forecast runtime9 module boundaries');
 let out=raw.slice(0,marks[0].index);
 const skipped=new Set();
 for(let i=0;i<marks.length;i++){
  const m=marks[i],key=m[1].split('/').at(-1).replace(/\.js$/,'');
  if(SKIP9.has(key)){skipped.add(key);continue;}
  out+=raw.slice(m.index,marks[i+1]?.index??raw.length);
 }
 if(skipped.size!==SKIP9.size)throw Error('Forecast runtime9 module set changed');
 return out;
}

const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const SOURCE='assets/js/aq-bundle-7-7c0095ea3d.js',OUTPUT='assets/js/aq-native-forecast-runtime.js';
const hash=s=>createHash('sha256').update(s).digest('hex');
export function generateForecastRuntime(root=ROOT,check=false){
 const raw=fs.readFileSync(path.join(root,SOURCE),'utf8'),result=renderForecastRuntime(raw);
 const source9='assets/js/aq-native-runtime-9.js',output9='assets/js/aq-native-forecast-runtime-9.js';
 const raw9=fs.readFileSync(path.join(root,source9),'utf8'),result9=renderForecastRuntime9(raw9);
 const runtime9={source:source9,output:output9,sourceSha256:hash(raw9),sha256:hash(result9)};
 const manifest={schema:1,source:SOURCE,output:OUTPUT,sourceSha256:hash(raw),sha256:hash(result),runtime9};
 const entries=[[OUTPUT,result],[output9,result9],['assets/data/forecast-route-runtime-manifest.json',JSON.stringify(manifest,null,2)+'\n']];
 for(const [p,s] of entries){
  if(check){if(fs.readFileSync(path.join(root,p),'utf8')!==s)throw Error(p+' stale; run node scripts/build-forecast-route-runtime.mjs');}
  else fs.writeFileSync(path.join(root,p),s);
 }
 console.log('Forecast-only runtime:',Buffer.byteLength(raw),'->',Buffer.byteLength(result),'bytes');
 return manifest;
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url))generateForecastRuntime(ROOT,process.argv.includes('--check'));
