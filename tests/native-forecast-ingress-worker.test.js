'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),crypto=require('node:crypto');
const root=path.join(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8'),digest=p=>crypto.createHash('sha256').update(fs.readFileSync(path.join(root,p))).digest('hex').slice(0,16);
const source=read('assets/dist/aq-bundle-js2-bdeaca2ae4.js'),start=source.indexOf('  const signAt = (key, ms)'),end=source.indexOf('  const skyDateInput =',start),original=source.slice(start,end),worker=read('assets/js/native-forecast-ingress-worker.js');
test('Native forecast worker preserves exact ingress algorithms and pinned engine assets',()=>{
 assert(worker.includes(original),'worker source must contain the original signAt/next/prev calculations verbatim');
 for(const p of ['astronomy.min.js','assets/js/astro-engine.js'])assert(worker.includes('/'+p+'?v=sha256-'+digest(p)));
 const engine=read('assets/js/astro-engine.js');
 const astroPart=s=>s.slice(s.indexOf('const Astro = (() => {'),s.indexOf("if (typeof window !== 'undefined') window.Astro = Astro;"));
 assert.equal(astroPart(source).replace("if (typeof module !== 'undefined') module.exports = Astro;\n",''),astroPart(engine));
 const html=read('daily-horoscope/index.html'),core='assets/js/aq-native-forecast-core.min.js';assert(html.includes('/'+core+'?v=sha256-'+digest(core)));assert(!html.includes('assets/dist/aq-bundle-js2-bdeaca2ae4.js?v='));assert(read('natal-chart/index.html').includes('assets/dist/aq-bundle-js2-bdeaca2ae4.js'));
});
test('Worker message path preserves the original scans with a deterministic synthetic ephemeris',()=>{
 // Lightweight deterministic harness only; the true Astronomy Engine and the
 // actual browser worker were compared independently with three real instants.
 const rates={moon:13,sun:1,mercury:1.2,venus:0.9,mars:0.4,jupiter:0.08,saturn:0.04,uranus:0.015,neptune:0.01,pluto:0.006};
 const astro={jdFromMs:ms=>ms/864e5,yearOf:()=>2026,deltaT:()=>0,lonOf:(key,jd)=>((jd*rates[key]+18)%360+360)%360};
 const s={console,Date,Math,Intl,Astro:astro};s.self=s;s.window=s;vm.createContext(s);
 s.importScripts=()=>{};
 let result;s.postMessage=x=>{result=x};vm.runInContext(worker,s);
 const baseline=vm.runInContext('(ms=>{'+original+'const next={},prev={};for(const k of Object.keys(HORIZON)){next[k]=nextIngress(k,ms);prev[k]=prevIngress(k,ms);}return {next,prev};})',s);
 for(const iso of ['2026-12-22T13:00:00Z','1999-09-25T05:16:00Z','2027-01-01T04:30:00Z']){
  const ms=Date.parse(iso);s.onmessage({data:{id:1,ms}});assert.equal(result.error,undefined);const expected=baseline(ms);
  assert.equal(JSON.stringify(result.next),JSON.stringify(expected.next),iso+' next ingress');
  assert.equal(JSON.stringify(result.prev),JSON.stringify(expected.prev),iso+' previous ingress');
 }
});
