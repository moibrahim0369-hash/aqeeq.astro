import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const read=p=>fs.readFileSync(new URL('../'+p,import.meta.url),'utf8');
test('compact Sky tab payload matches every canonical HTML guide exactly',()=>{
 const payload=JSON.parse(read('assets/data/live-sky-route-guides.json'));
 assert.equal(Object.keys(payload).length,30);
 for(const [route,data] of Object.entries(payload)){
   const html=read(route.slice(1)+'index.html');
   const article=html.match(/<article\b[^>]*aria-labelledby="aq-editorial-live-sky"[^>]*>[\s\S]*?<\/article>/)?.[0];
   assert.equal(data.article,article,route);
   assert.equal(data.canonical,'https://aqeeqastro.com'+route);
   assert.ok(html.includes('href="'+data.canonical+'"'));
   assert.equal(JSON.parse(data.structured)['@context'],'https://schema.org');
 }
});
test('single-planet longitude uses the exact same chart zodiac at every tested timestamp',()=>{
 const sandbox=vm.createContext({console,Intl,Date});
 sandbox.window=sandbox;
 for(const f of ['astronomy.min.js','assets/js/astro-engine.js'])vm.runInContext(read(f),sandbox,{filename:f});
 const A=sandbox.Astro, dates=['1901-01-12T00:00:00Z','1999-09-25T05:16:00Z','2026-12-16T11:00:00Z','2026-12-22T11:04:00Z','2027-01-01T01:23:00Z','2099-12-31T18:30:00Z'];
 for(const date of dates){
  const t=Date.parse(date),jd=A.jdFromMs(t),tt=jd+A.deltaT(A.yearOf(jd))/86400;
  const chart=A.chart({utcMs:t,lat:30,lon:31,known:false});
  for(const key of ['sun','moon','mercury','venus','mars','jupiter','saturn','uranus','neptune','pluto']){
    const old=chart.bodies.find(x=>x.key===key).lon, fast=A.lonOf(key,tt);
    const diff=Math.abs(((fast-old+540)%360)-180);
    assert.ok(diff<1e-8,date+' '+key+' '+diff);
  }
 }
});
