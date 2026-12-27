'use strict';
const assert=require('node:assert/strict'),test=require('node:test'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.resolve(__dirname,'..'),L=require('../vedic-lab/core.js');
const sb={document:{addEventListener(){},getElementById(){return null},body:{},querySelectorAll(){return []}},MutationObserver:class{observe(){}},window:{addEventListener(){}},console,Intl,Date,Math,Number,Array,Object,RangeError,Error};
vm.createContext(sb);
for(const f of ['astronomy.min.js','assets/js/astro-engine.js','assets/js/vedic-extras.js','assets/js/vedic-chart.js']){
  vm.runInContext(fs.readFileSync(path.join(root,f),'utf8'),sb);if(f==='astronomy.min.js')sb.Astronomy=sb.window.Astronomy||sb.Astronomy;
}
const A=sb.window.Astro,V=sb.window.AqVedicChart;
test('Virgo / Saturn sixth: rulership, aspects, dignity and three diagram house mappings',()=>{
 const c=L.simulation(160,{saturn:310}),m=V.build(c,1);
 assert.equal(m.lagna,5);assert.equal(m.items[0].house,5);
 assert.deepEqual(L.lordHouses('saturn',5),[5,6]);
 assert.deepEqual(L.drishti('saturn',6).map(d=>d.house),[8,12,3]);
 assert.equal(L.dignity('saturn',10),'في برجه');
 for(let a=0;a<12;a++)for(const type of ['north','south','east']){
  const cs=L.cells(type,a);assert.equal(cs.length,12);assert.equal(new Set(cs.map(v=>v.h)).size,12);assert.equal(new Set(cs.map(v=>v.s)).size,12);
  for(const v of cs)assert.equal(v.s,L.signAt(v.h,a));
 }
});
test('true chart uses existing ephemeris and exact historical UTC; known Swiss reference',()=>{
 const c=L.calculate(A,{y:1985,m:2,d:28,hh:23,mm:55,tz:'UTC',lat:51.5,lon:0});
 assert.equal(c.utcMs,Date.parse('1985-02-28T23:55:00Z'));assert.equal(c.revision,'lahiri-mean-v2');
 for(const [key,expected] of [['moon',58.18475864],['sun',316.70280475]])assert.ok(Math.abs(A.d180(c.bodies.find(b=>b.key===key).lon-expected))*3600<=4);
 const node=c.bodies.find(b=>b.key==='node'),ketu=c.bodies.find(b=>b.key==='ketu');assert.ok(Math.abs(L.norm(ketu.lon-node.lon)-180)<1e-8);
 assert.equal(c.bodies.length,9);assert.equal(c.bodies.every(b=>b.house===L.house(L.sign(b.lon),L.sign(c.asc))),true);
 const d9=V.build(c,9);assert.equal(d9.items.length,9);assert.equal(d9.lagna,sb.window.AqVedic.div(c.asc,9));
 const local=L.calculate(A,{y:2000,m:1,d:1,hh:12,mm:0,tz:'Africa/Cairo',lat:30.04,lon:31.24});
 assert.equal(local.utcMs,A.localToUtcMs(2000,1,1,12,0,'Africa/Cairo'));
});
test('fails closed with unavailable ephemeris, invalid civil time, DST gap/fold, or invalid offsets',()=>{
 assert.throws(()=>L.calculate(A,{y:2026,m:3,d:8,hh:2,mm:30,tz:'America/New_York',lat:40,lon:-74}),e=>e.code==='NONEXISTENT_LOCAL_TIME');
 assert.throws(()=>L.calculate(A,{y:2026,m:11,d:1,hh:1,mm:30,tz:'America/New_York',lat:40,lon:-74}),e=>e.code==='AMBIGUOUS_LOCAL_TIME');
 assert.throws(()=>L.calculate(A,{y:2026,m:2,d:30,hh:1,mm:30,tz:'UTC',lat:0,lon:0}));
 assert.throws(()=>L.calculate(A,{y:2026,m:2,d:1,hh:1,mm:30,tz:'UTC',lat:0,lon:0,offset:15}));
 const broken={...A,vedicSky:()=>{throw Error('engine unavailable')}};
 assert.throws(()=>L.calculate(broken,{y:2000,m:1,d:1,hh:12,mm:0,tz:'UTC',lat:0,lon:0}),/engine unavailable/);
});
test('Nakshatra and Pada boundaries; opposite nodes in manual simulation',()=>{
 assert.deepEqual(L.nak(0),{idx:0,pada:1,lordIdx:0});
 assert.deepEqual(L.nak(13+1/3+1e-7),{idx:1,pada:1,lordIdx:1});
 assert.deepEqual(L.nak(359.99),{idx:26,pada:4,lordIdx:8});
 assert.deepEqual(L.simulation(0,{node:350}).bodies.map(b=>b.lon),[350,170]);
 assert.throws(()=>L.simulation(0,{saturn:360}));
 assert.deepEqual(L.drishti('node',2),[]);
});
