import fs from 'node:fs';
import vm from 'node:vm';
import {createHash} from 'node:crypto';
import {test} from 'node:test';
import assert from 'node:assert/strict';
const read=p=>fs.readFileSync(new URL('../'+p,import.meta.url),'utf8');
function load(source){
  const world={console,Intl,Date,Math,Map}; world.window=world;world.self=world;vm.createContext(world);
  vm.runInContext(read('astronomy.min.js'),world);
  vm.runInContext(read('assets/js/astro-engine.js'),world);
  let calls=0;const orig=world.Astro.lonOf;
  world.Astro.lonOf=(...args)=>{calls++;return orig(...args)};
  vm.runInContext(source,world);
  return {C:world.AqHomeForecastContext,calls:()=>calls};
}
test('exact timestamp memoization preserves the current event readings and their details',()=>{
  const src=read('assets/js/home-forecast-context.js');
  const original=src.replace(/  function point\(i,ms\)\{[\s\S]*?\n  \}\n  function state/, `  function point(i,ms){
    var A=window.Astro,jd=A.jdFromMs(ms);pointEngine=A;pointAstronomy=window.Astronomy;
    return norm(A.lonOf(keys[i],jd+A.deltaT(A.yearOf(jd))/86400));
  }
  function state`);
  assert.notEqual(original,src);
  const baseline=load(original),cached=load(src);
  for(const at of ['2026-12-22T13:00:00Z','2027-01-01T12:34:56Z','2026-08-12T19:00:00Z','1999-09-25T05:16:00Z'].map(Date.parse)){
    for(let sign=0;sign<12;sign++){
      const a=baseline.C.cards(at,sign,null), b=cached.C.cards(at,sign,null);
      assert.equal(JSON.stringify(a),JSON.stringify(b));
      for(const card of Object.values(a).filter(Boolean))
        assert.equal(JSON.stringify(baseline.C.byId(at,sign,card.id)),JSON.stringify(cached.C.byId(at,sign,card.id)));
    }
  }
  assert.ok(cached.calls()<baseline.calls()/3, 'Repeated unchanged ephemeris inputs should not be recalculated');
});

test('Home retains the original shared sidereal exports without initializing the hidden calculator',()=>{
 const runtime=read('assets/js/aq-home-runtime-7.js');
 const home=runtime.match(/\/\* assets\/js\/extended-astro-charts\.js — exact shared exports only \*\/\n([\s\S]*?)\n;\n/)[1];
 const full=read('assets/js/extended-astro-charts.js');
 for(const [from,to] of [
   ['  function engineChart(utcMs,natal){','  function natalHouseFor('],
   ['  function ayanamsa(jde){','  function renderChart(']
 ])assert.ok(home.includes(full.slice(full.indexOf(from),full.indexOf(to,full.indexOf(from)))));
 const world={console,Intl,Date,Math,Map};world.window=world;world.self=world;vm.createContext(world);
 vm.runInContext(read('astronomy.min.js'),world);vm.runInContext(read('assets/js/astro-engine.js'),world);vm.runInContext(home,world);
 const A=world.Astro,E=world.AqEam;
 for(const utcMs of [Date.UTC(1999,8,25,4,16),Date.UTC(2026,11,22,12)]){
   const ch=A.chart({utcMs,lat:30.0444,lon:31.2357,hs:'whole',known:true});
   const v=E.siderealChart({ch,utcMs}),offset=A.lahiriAyanamsa(ch.jde);
   assert.equal(v.ayanamsa,offset);assert.equal(v.asc,A.norm(ch.asc-offset));
   assert.deepEqual(Array.from(v.bodies,x=>x.lon),Array.from(ch.bodies,x=>A.norm(x.lon-offset)));
 }
 assert.equal(typeof world.AqeeqCopyMap.attach,'function');
});

test('Home Chiron ephemeris packing is lossless at every stored date and exact between samples',()=>{
 const original=read('assets/dist/aq-bundle-js2-bdeaca2ae4.js');
 const packed=read('assets/js/aq-home-core.min.js');
 const table=original.match(/const CHIRON_TAB = "([0-9a-z]+)";/)[1];
 const decoder=packed.slice(packed.indexOf('const CHIRON_PACKED='),packed.indexOf('function chironLon('));
 const sandbox={atob};vm.createContext(sandbox);
 assert.equal(vm.runInContext(decoder+';unpackChiron()',sandbox),table,'all 73,418 records byte-for-byte identical');
 function load(source,compact){
  const world={console,Intl,Date,Math,atob};world.window=world;world.self=world;vm.createContext(world);
  vm.runInContext(read('astronomy.min.js'),world);
  const start=source.indexOf(compact?'const Astro=(()=>{':'const Astro = (() => {');
  const end=source.indexOf(compact?'if(typeof module!=="undefined")module.exports=Astro;':'if (typeof module !== \'undefined\') module.exports = Astro;',start);
  assert.ok(start>=0&&end>start);
  const keys=source.match(/const PLANET_KEYS\s*=\s*\[[^\]]+\];/)[0];
  vm.runInContext(keys+'\n'+source.slice(start,end)+';window.Astro=Astro;',world);
  return world.Astro;
 }
 const a=load(original,false),b=load(packed,true);
 for(let y=1900;y<=2100;y++)for(const [month,day] of [[0,1],[5,14],[11,31]]) {
  const jd=a.jdFromMs(Date.UTC(y,month,day,13,47));
  const jde=jd+a.deltaT(a.yearOf(jd))/86400;
  assert.equal(b.lonOf('chiron',jde),a.lonOf('chiron',jde),`Chiron ${y}/${month+1}/${day}`);
 }
 assert.doesNotMatch(read('assets/js/aq-home-forecast.min.js'),/chart-result-banner\.js/);
 assert.match(read('assets/js/aq-bundle-9-60dd97291b.js'),/chart-result-banner\.js/);
});

test('packed Home transit worker returns the same public cards and exact event meters',()=>{
 function worker(path){
  let answer;
  const world={console,Intl,Date,atob,location:{search:''}};world.window=world;world.self=world;world.postMessage=v=>answer=v;vm.createContext(world);
  world.importScripts=(...urls)=>{for(const u of urls)vm.runInContext(read(u.split('?')[0].replace(/^\//,'')),world);};
  vm.runInContext(read(path),world);
  return (type,stamp,item)=>{world.onmessage({data:{id:1,type,stamp,item}});assert.equal(answer.error,undefined);return JSON.parse(JSON.stringify(answer.result));};
 }
 const original=worker('assets/js/live-sky-compute-worker.js'),packed=worker('assets/js/live-sky-home-packed-worker.js');
 for(const date of ['1999-09-25T05:16:00Z','2026-12-22T14:00:00Z','2027-01-01T04:30:00Z','2024-04-08T18:17:00Z']){
  const t=Date.parse(date),cards=original('list',t);assert.deepEqual(packed('list',t),cards,date);
  for(const item of [cards.find(x=>x.id==='w-moon'),cards.find(x=>x.id==='w-jupiter'),cards.find(x=>x.kind==='aspect')].filter(Boolean))assert.deepEqual(packed('meters',t,item),original('meters',t,item),date+' '+item.id);
 }
 const hash=s=>createHash('sha256').update(s).digest('hex').slice(0,16);
 const workerSource=read('assets/js/live-sky-home-packed-worker.js'),engineSource=read('assets/js/astro-engine-home-packed.js');
 assert.equal(workerSource,read('assets/js/live-sky-compute-worker.js').replace('/assets/js/astro-engine.js?v=20261222-sky-responsive','/assets/js/astro-engine-home-packed.js?v=sha256-'+hash(engineSource)));
 assert.ok(read('assets/js/aq-home-forecast.min.js').includes('/assets/js/live-sky-home-packed-worker.js?v=sha256-'+hash(workerSource)));
 const oldTable=read('assets/js/astro-engine.js').match(/const CHIRON_TAB = "([0-9a-z]+)";/)[1];
 const decoder=engineSource.slice(engineSource.indexOf('const CHIRON_PACKED ='),engineSource.indexOf('function chironLon('));
 const sandbox={atob};vm.createContext(sandbox);
 assert.equal(vm.runInContext(decoder+';unpackChiron()',sandbox),oldTable);

 assert.match(read('assets/js/aq-bundle-9-60dd97291b.js'),/live-sky-compute-worker\.js\?v=20261222-sky-responsive/);
});
