'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const read=p=>fs.readFileSync(path.resolve(__dirname,'..',p),'utf8');
const sandbox={window:{},Math,Date,Intl,console};
const w=sandbox.window;
vm.createContext(sandbox);
const run=s=>vm.runInContext(s,sandbox);
run(read('astronomy.min.js'));
sandbox.Astronomy=w.Astronomy;
run(read('assets/js/astro-engine.js')+'\nwindow.Astro=Astro');
const A=w.Astro;
w.AqEam={ayanamsa:A.lahiriAyanamsa,norm:A.norm,siderealLongitudeAt:A.siderealLongitudeAt};
for(const module of ['extras','pratyantar','compat-core','doshas-core','shadbala','varshaphala','ashtakavarga'])run(read('assets/js/vedic-'+module+'.js'));
const V=w.AqVedic;
const sidereal=vm.runInNewContext('('+read('assets/js/extended-astro-charts.js').match(/function siderealChart\(natal\)\{[\s\S]*?\n  \}/)[0]+')',
 {Astro:A,norm:A.norm,ayanamsa:A.lahiriAyanamsa});
test('108 lunar quarters, wrap, subperiod boundaries and a second Vimshottari cycle',async()=>{
 const server=await import('../supabase/functions/_shared/vedic-engine.js');
 const t=Date.UTC(1984,10,9);
 for(let i=0;i<=108;i++){
  const x=i*10/3,quarter=i%108;
  const y=w.AqVedicCompat.person({moon:x});
  assert.equal(y.nak,Math.floor(quarter/4));
  assert.equal(y.pada,1+quarter%4);
  assert.equal(Math.floor(V.lunarUnits(x)),quarter);
  assert.equal(Math.floor(V.lunarUnits(x-1e-8)),(quarter+107)%108);
  const cycle=V.dashas(x,t);
  assert.equal(cycle.length,9);assert.equal(cycle[0].lord,Math.floor(quarter/4)%9);
  if(i%4===0)assert.equal(cycle[0].s,t);
  const next=V.dashas(x,t,cycle[8].e);
  assert.equal(next.length,18);assert.equal(next[9].s,cycle[8].e);
  assert.equal(V.current(next,cycle[8].e),next[9]);
  assert.equal(JSON.stringify(next),JSON.stringify(server.dashas(x,t,cycle[8].e)));
  for(const m of cycle)for(const a of V.antars(m)){
   const list=V.pratyantars(a);
   assert.equal(list.length,9);assert.equal(list[0].s,a.s);assert.equal(list[8].e,a.e);
   for(let j=1;j<9;j++)assert.equal(list[j].s,list[j-1].e);
  }
 }
});
test('Manglik natal and compatibility views agree for every sign of ascendant, Moon, Mars and Jupiter',()=>{
 const C=w.AqVedicCompat,D=w.AqDoshaCore;
 const keys=['sun','moon','mars','mercury','jupiter','venus','saturn','node'];
 for(let a=0;a<12;a++)for(let m=0;m<12;m++)for(let r=0;r<12;r++)for(let j=0;j<12;j++){
  const data={known:true,asc:a*30,moon:m*30,mars:r*30,jupiter:j*30};
  const expected=C.person(data).manglik;
  const actual=D.compute({...data,bodies:keys.map((key,i)=>({key,lon:data[key]??i*23+1}))}).doshas.manglik;
  for(const field of ['label','level','house','fromMoon','complete'])assert.equal(actual[field],expected[field]);
  for(const field of ['cancel','lines','refs'])assert.deepEqual(actual[field],expected[field]);
 }
 assert.equal(C.person({known:false,moon:10,mars:15}).manglik.complete,false);
 assert.equal(D.compute({known:true,asc:5,bodies:[]}),null);
});
test('Ashtakavarga contributions, Shadbala sums and sidereal solar returns across locations',()=>{
 const cities=[[30.04,31.24],[-33.9,151.2],[51.5,-.1],[28.61,77.2],[-23.54,-46.63],[35.6,139.76]];
 for(let i=0;i<12;i++){
  const [lat,lon]=cities[i%6];
  const utcMs=Date.UTC(1975+3*i,i,i+3,i*2,29),opts={utcMs,lat,lon,hs:'whole',known:true};
  const natal={...opts,ch:A.chart(opts)},ch=sidereal(natal);
  const asht=w.AqAshtakavarga.calculate(ch);
  assert.equal(asht.total,337);assert.equal(asht.sav.length,12);
  assert.deepEqual(Array.from(asht.bav,b=>b.values.reduce((x,y)=>x+y,0)),[48,49,39,54,56,52,39]);
  const strengths=w.AqShadbala.calculate(ch,natal);
  assert.equal(strengths.rows.length,7);
  for(const b of strengths.rows){
   if(b.total===null){assert.equal(strengths.complete,false);continue;}
   assert.ok(Number.isFinite(b.total));assert.ok(Math.abs(b.sthana+b.dig+b.kala+b.chesta+b.naisargika+b.drik-b.total)<1e-8);
   assert.ok(Math.abs(b.rupas-b.total/60)<1e-8);
  }
  const solar=w.AqVarshaphala.calculate(ch,natal,2027,{lat,lon});
  assert.ok(solar.residual<1e-6);
  assert.ok(Math.abs(A.d180(A.siderealLongitudeAt('sun',solar.returnMs)-ch.bodies.find(b=>b.key==='sun').lon))<1e-5);
  assert.ok(Math.abs((solar.nextMs-solar.returnMs)/86400000-365.256)<0.1);
  for(const api of [w.AqAshtakavarga,w.AqShadbala,w.AqVarshaphala])assert.throws(()=>api.calculate({...ch,known:false},natal,2027,{lat,lon}));
 }
});
