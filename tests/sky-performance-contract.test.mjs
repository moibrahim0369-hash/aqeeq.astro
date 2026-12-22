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

test('native Sky variants are fingerprinted on all five directly routed documents only',()=>{
 const paths=['live-sky/','live-sky/moon-today/','live-sky/transits/','live-sky/retrogrades/','live-sky/planets/jupiter/'];
 const variants=['assets/js/aq-bundle-7-7c0095ea3d-sky-route.js','assets/css/aq-bundle-1-37dac89bcd-sky-route.css','assets/css/aq-bundle-2-eeba0065cc-sky-route.css','assets/css/aq-bundle-4-187d4d53aa-sky-route.css',...['3-5e3b81ca14','5-b28f25659e','7-7796054c05','9-44d263bd63','12-5a739b190f','16-2d53a6f157'].map(x=>'assets/css/aq-bundle-'+x+'-sky-route.css')];
 const home=read('index.html'),natal=read('natal-chart/index.html');
 for(const v of variants){
  const original=v.replace('-sky-route','');assert.ok(read(v).length<read(original).length,v);
  assert.ok(!home.includes(v)&&!natal.includes(v),v);
  for(const path of paths){const h=read(path+'index.html');assert.ok(h.includes(v+'?v=sha256-'),path+' '+v);assert.ok(!h.includes(original+'?')&&!h.includes(original+'"'),path+' original '+v);}
 }
});

test('native Sky preserves route IDs but omits six unreachable calculator forms and Matrix data bootstrap',()=>{
 const paths=['live-sky/','live-sky/moon-today/','live-sky/transits/','live-sky/retrogrades/','live-sky/planets/jupiter/'];
 const ids=['lifepath-compat','matrix-compat','matrix-child','year2027','karmic','compat'];
 for(const path of paths){const h=read(path+'index.html');for(const id of ids)assert.ok(h.includes('<section class="sec" id="'+id+'" data-aq-sky-dormant hidden></section>'),path+' '+id);assert.ok(!h.includes('destiny-matrix-data.js?v=202612091150'),path);assert.ok(h.includes('live-sky-native-navigation.js'),path);}
 assert.ok(!read('natal-chart/index.html').includes('data-aq-sky-dormant'));
 assert.ok(!read('destiny-matrix/index.html').includes('data-aq-sky-dormant'));
});

test('native Sky only uses the formatting-only slim core; other calculator routes retain original core',()=>{
 const variant='assets/js/aq-native-sky-core.min.js',original='assets/dist/aq-bundle-js2-bdeaca2ae4.js';
 const core=read(variant),full=read(original);assert.ok(core.length<full.length);
 for(const name of ['LP1_SOURCE_SECTIONS','LP_COMPLETE_SOURCE','LP_MASTER_SOURCE_4_7','LP_MASTER_SOURCE_1_3','LP1_REVISED_SOURCE'])assert.ok(core.includes(name+'=')||core.includes(name+' ='),name);
 for(const path of ['live-sky/','live-sky/moon-today/','live-sky/transits/','live-sky/retrogrades/','live-sky/planets/jupiter/']){const h=read(path+'index.html');assert.ok(h.includes(variant+'?v=sha256-'),path);assert.ok(!h.includes(original+'?'),path);}
 assert.ok(!read('natal-chart/index.html').includes(variant));assert.ok(!read('life-path/index.html').includes(variant));
});
