import fs from 'node:fs';
import vm from 'node:vm';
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
