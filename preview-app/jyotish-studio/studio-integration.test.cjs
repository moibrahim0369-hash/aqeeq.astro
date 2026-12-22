'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const repo=process.env.AQ_STUDIO_SOURCE_ROOT||path.resolve(__dirname,'../..');
const read=p=>fs.readFileSync(path.join(repo,p),'utf8');
assert.equal(require('node:crypto').createHash('sha256').update(fs.readFileSync(path.join(repo,'astronomy.min.js'))).digest('hex'),'d1b3ab4b86aa409f78c0f0d95162a847496cba7e938eb6f4712cf9c1c45f4a2e');
const local=p=>fs.readFileSync(path.join(__dirname,p),'utf8');
const stub={readyState:'loading',addEventListener(){},querySelectorAll(){return []},getElementById(){return null},body:{}};
const sb={console,Date,Math,Intl,Map,Set,document:stub,MutationObserver:class{observe(){}},addEventListener(){}};sb.window=sb;sb.globalThis=sb;vm.createContext(sb);
const run=(s,p)=>vm.runInContext(s,sb,{filename:p});
for(const p of ['astronomy.min.js','assets/js/astro-engine.js'])run(read(p),p);
run(local('studio-native.js'),'studio-native.js');
for(const p of ['vedic-extras','vedic-chart','vedic-doshas-core','vedic-pratyantar','vedic-shadbala','vedic-ashtakavarga','vedic-varshaphala','vedic-compat-core','vedic-narratives'])run(read('assets/js/'+p+'.js'),p);
for(const p of ['studio-core.js','studio-provider.js','studio-evidence.js'])run(local(p),p);
const P=sb.AqStudioProvider,S=sb.AqJyotishStudio,E=sb.AqStudioEvidence;
const a=P.build(sb,{name:'Test A',date:'1999-09-25',time:'07:16',city:'Cairo',lat:'30.0444',lon:'31.2357',tz:'Africa/Cairo',offset:'',margin:''});
const b=P.build(sb,{name:'Test B',date:'1995-06-15',time:'08:30',city:'Cairo',lat:'30.0444',lon:'31.2357',tz:'Africa/Cairo',offset:'',margin:''});
assert.equal(a.natal.utcMs,Date.parse('1999-09-25T04:16:00Z'));
assert.equal(a.adapter.chart(1).items.length,9);
assert.equal(a.adapter.chart(9).n,9);
assert.throws(()=>a.adapter.chart(60),/هامش/);
assert.throws(()=>P.build(sb,{...a.input,date:'2026-04-24',time:'00:30'}));
assert.throws(()=>P.build(sb,{...a.input,time:''}));
assert.notEqual(a.natal.utcMs,b.natal.utcMs);
const m=P.pair(sb,a,b,true),F=P.facts(sb,a),G=P.facts(sb,b);
assert.equal(m.ashtakoot.rows.length,8);assert.equal(m.dashakoot.rows.length,10);
const period=P.period(sb,a,2027,1);assert.ok(period.intervals.length);assert.equal(period.first.length,8);assert.equal(period.start,sb.Astro.localToUtcMs(2027,1,1,0,0,'Africa/Cairo','compatible'));const annual=P.period(sb,a,2027,'');assert.ok(annual.end>period.end);assert.ok(E.forecast(sb,a,null,'monthly',0,F)[0][1].includes('شهر'));
// Life atlas retains uncut parent durations for subdivision, clips only displayed intervals.
const life=P.lifePeriods(sb,a,1), raw=a.adapter.dashas();
assert.equal(life.entries[0].s,a.natal.utcMs);
assert.equal(life.entries[0].originalStart,raw[0].s);
assert.equal(life.entries[8].e,raw[8].e);
for(let mi=0;mi<life.major.length;mi++){
 const sub=P.lifePeriods(sb,a,2,mi,0);
 assert.equal(sub.entries[0].s,Math.max(raw[mi].s,a.natal.utcMs));
 assert.equal(sub.entries.at(-1).e,raw[mi].e);
 for(let ai=0;ai<sub.antars.length;ai++){
  const fine=P.lifePeriods(sb,a,3,mi,ai);
  assert.equal(fine.entries[0].s,sub.antars[ai].s);
  assert.equal(fine.entries.at(-1).e,sub.antars[ai].e);
  for(let i=1;i<fine.entries.length;i++)assert.equal(fine.entries[i].s,fine.entries[i-1].e);
  assert.ok(fine.entries.every(p=>p.e>p.s&&p.s>=a.natal.utcMs&&p.indicators.every(f=>f.occupied>=1&&f.occupied<=12&&f.topics.length>0)));
 }
}
assert.notDeepEqual(P.lifeRows(sb,a,2,0,0),P.lifeRows(sb,a,2,1,0));
assert.notDeepEqual(P.lifeRows(sb,a,1),P.lifeRows(sb,b,1));
assert.throws(()=>P.lifePeriods(sb,a,3,99,0),/اختر/);
assert.ok(E.individual(sb,a,"cycles",2,F,{majorIndex:1,antarIndex:0}).length>1);
const exceptions=[];
for(const [mode,groups] of Object.entries(S.catalog))for(const g of groups)for(let i=0;i<g.topics.length;i++){try{
 const rows=mode==='individual'?E.individual(sb,a,g.id,i,F):mode==='pair'?E.matching(sb,a,b,m,g.id,i,F,G):E.forecast(sb,a,period,g.id,i,F);
 assert.ok(Array.isArray(rows));assert.ok(rows.every(r=>Array.isArray(r)&&r.length===2));assert.ok(rows.every(r=>r[1]!==undefined));
}catch(e){if(!/استقرار|هامش/.test(e.message))exceptions.push([mode,g.id,i,e.message]);}}
console.log('Evidence exceptions:',exceptions);assert.deepEqual(exceptions,[]);
const sade=sb.AqStudioNative.sadeCycles({ch:a.sid});assert.ok(sade.cl.length>0);assert.ok(sade.cl.every(c=>c.ph.every(p=>p.length)));
assert.equal(sb.AqStudioNative.revision,'lahiri-mean-v2');console.log('PASS: real engine, civil time, charts, pair, forecasts, evidence, Sade Sati.');
const today=P.calendarRange(sb,a,"today","","",Date.parse("2027-01-01T10:00:00Z"));
assert.equal(today.start,sb.Astro.localToUtcMs(2027,1,1,0,0,"Africa/Cairo","compatible"));
const week=P.calendarRange(sb,a,"week","2027-01-01","");
assert.equal(week.end,sb.Astro.localToUtcMs(2027,1,8,0,0,"Africa/Cairo","compatible"));
const custom=P.calendarRange(sb,a,"custom","2027-01-03","2027-01-05");
assert.equal(custom.end,sb.Astro.localToUtcMs(2027,1,6,0,0,"Africa/Cairo","compatible"));
assert.ok(custom.intervals.length);
assert.throws(()=>P.calendarRange(sb,a,"custom","2027-03-01","2027-02-01"));
assert.throws(()=>P.calendarRange(sb,a,"custom","2027-02-30","2027-03-30"));
assert.throws(()=>P.calendarRange(sb,a,"multi","2027-01-01","2040-01-01"));
const rangeRows=E.forecast(sb,a,custom,"range",0,F);
assert.ok(rangeRows.some(x=>x[0]==="الفترة المحددة"));
console.log("PASS: daily, weekly, custom and invalid date ranges.");
for(const n of [...new Set([...S.chapterMaps("love"),...S.chapterMaps("wealth"),...S.chapterMaps("career"),...S.chapterMaps("education")])]){
 const m=a.adapter.chart(n),label=S.chartLabel(n);
 assert.match(sb.AqVedicChart.svg(m,label),/vc-north/);
 assert.match(sb.AqVedicChart.svgSouth(m,label),/vc-south/);
}
console.log("PASS: chapter-mapped real natal charts render north and south SVGs.");

// Trace joins must be justified by actual D1 rulership/occupancy and by
// original engine period intervals; no inferred windows or synthetic placements.
const classical=["mars","venus","mercury","moon","sun","mercury","venus","mars","jupiter","saturn","saturn","jupiter"];
const knownKeys=["ketu","venus","sun","moon","mars","node","jupiter","saturn","mercury"];
const domainCases=[["love",9,[5,7],"range-love"],["money",2,[2,11],"range-money"],["work",10,[6,10,11],"range-work"]];
for(const [client,facts] of [[a,F],[b,G]]){
 const year=P.period(sb,client,2027,"");
 const one=P.calendarRange(sb,client,"custom","2027-01-03","2027-01-05");
 for(const [key,division,houses,rangeId] of domainCases){
  const trace=E.topicTrace(sb,client,facts,key,year);
  const target=client.adapter.chart(division);
  assert.ok(trace.timeline.hasCoverage);
  assert.equal(trace.division,division);
  assert.equal(trace.houseLinks.map(h=>h.house).join(","),houses.join(","));
  assert.equal(trace.missing,false);
  for(const link of trace.houseLinks){
   assert.equal(link.ruler,classical[(facts.map.lagna+link.house-1)%12]);
   assert.equal(link.rulerHouse,facts.planet(link.ruler).house+1);
  }
  for(const link of trace.divisionLinks)assert.equal(link.house,target.items.find(x=>x.key===link.ruler).house+1);
  const relevant=new Set(trace.houseLinks.flatMap(h=>[h.ruler,...h.occupants]));
  const matchingIntervals=year.intervals.filter(x=>[x.maha,x.antar,x.prat].some(k=>relevant.has(knownKeys[k])));
  assert.equal(trace.windows.length,matchingIntervals.length);
  for(let n=0;n<trace.windows.length;n++){
   const w=trace.windows[n], original=matchingIntervals[n];
   assert.equal(w.start,original.s);assert.equal(w.end,original.e);
   assert.ok(w.start>=year.start&&w.end<=year.end);
   assert.ok(w.matches.length&&w.matches.every(x=>x.rules.length||x.occupies.length));
   for(const match of w.matches){
    assert.equal(w.chain[match.level],match.planet);
    assert.ok(match.rules.every(h=>trace.houseLinks.find(r=>r.house===h).ruler===match.planet));
    assert.ok(match.occupies.every(h=>facts.planet(match.planet).house+1===h));
   }
  }
  const rawSnapshots=[...year.first,...year.last].filter(x=>houses.includes(x.house));
  assert.equal(trace.snapshots.length,rawSnapshots.length);
  for(const z of trace.snapshots)assert.ok(rawSnapshots.some(x=>x.key===z.planet&&x.lon===z.longitude&&x.house===z.house));
  const ix=S.section("forecast","range").topics.findIndex(t=>t.id===rangeId);
  const rows=E.forecast(sb,client,one,"range",ix,facts);
  assert.ok(rows.some(r=>r[0].includes("تتبّع المؤشرات")));
  assert.ok(rows.some(r=>r[0]==="لقطتا العبور"));
  const empty=E.topicTrace(sb,client,facts,key,{...one,intervals:[]});
  assert.equal(empty.timeline.hasCoverage,false);assert.equal(empty.windows.length,0);
  const withheld={adapter:{known:false,chart(){throw Error("Must not request an unverified division");}}};
  assert.equal(E.topicTrace(sb,withheld,facts,key,one).missing,true);
  const unavailable=E.topicTrace(sb,{adapter:{known:true,chart(){throw Error("Unavailable division");}}},facts,key,one);
  assert.equal(unavailable.divisionUnavailable,true);
  assert.equal(unavailable.houseLinks.length,houses.length);
 }
}
assert.notEqual(E.topicTrace(sb,a,F,"work").houseLinks.map(x=>x.ruler).join(","),E.topicTrace(sb,b,G,"work").houseLinks.map(x=>x.ruler).join(","));
assert.equal(P.periodLordKey(null),null);assert.equal(P.periodLordKey(9),null);
console.log("PASS: actual D1 and D2/D9/D10 joins for two charts, precise dasha windows, snapshots, and fail-closed cases.");

// Civil-time regression cases with known UTC values, including two disambiguated
// instants from the same displayed local timestamp.
const testBirth=(date,time,tz,other={})=>P.build(sb,{...a.input,date,time,tz,...other});
const civil=[
 ['1900-01-01','00:00','UTC','1900-01-01T00:00:00Z'],
 ['2000-02-29','00:15','UTC','2000-02-29T00:15:00Z'],
 ['2000-02-29','12:15','UTC','2000-02-29T12:15:00Z'],
 ['1999-06-20','23:45','America/New_York','1999-06-21T03:45:00Z'],
 ['2012-02-29','12:00','Asia/Kathmandu','2012-02-29T06:15:00Z'],
 ['2000-01-01','00:00','Pacific/Kiritimati','1999-12-31T10:00:00Z'],
 ['2012-07-15','08:30','Australia/Lord_Howe','2012-07-14T22:00:00Z']
];
for(const [localDate,time,tz,expected] of civil){
 const subject=testBirth(localDate,time,tz);
 assert.equal(subject.natal.utcMs,Date.parse(expected),tz+' '+localDate);
 const d1=subject.adapter.chart(1);
 for(const key of ['sun','moon','mercury','venus','mars','jupiter','saturn','node']){
  const body=d1.items.find(x=>x.key===key);
  assert.ok(Math.abs(sb.Astro.d180(body.lon-sb.Astro.siderealLongitudeAt(key,subject.natal.utcMs)))<1e-7,key);
  assert.equal(body.house,(body.sign-d1.lagna+12)%12);
 }
}
for(const x of [['1900-02-29','12:15'],['2024-04-31','12:00'],['2000-01-01','24:00'],['2000-01-01','12:60'],['2099-01-01','12:00']]){
 assert.throws(()=>testBirth(...x,'UTC'));
}
assert.throws(()=>testBirth('2000-01-01','12:00','City/Unknown'),/المنطقة الزمنية/);
assert.throws(()=>testBirth('2000-01-01','12:00','UTC',{lat:'  '}),/مكان الميلاد/);
assert.throws(()=>testBirth('2000-01-01','12:00','UTC',{offset:'2.001'}),/فرق UTC/);
assert.throws(()=>testBirth('2024-04-26','00:30','Africa/Cairo'),e=>e.code==='NONEXISTENT_LOCAL_TIME');
assert.throws(()=>testBirth('2012-11-04','01:30','America/New_York'),e=>e.code==='AMBIGUOUS_LOCAL_TIME');
for(const [offset,expected,label] of [['-4','2012-11-04T05:30:00Z','UTC−04:00'],['-5','2012-11-04T06:30:00Z','UTC−05:00']]){
 const found=testBirth('2012-11-04','01:30','America/New_York',{offset});
 assert.equal(found.natal.utcMs,Date.parse(expected));
 assert.equal(found.offsetLabel,label);assert.equal(found.manualOffset,true);
}
const byGroup=(id,topic)=>Array.from(S.chapterMaps(id,topic?[{id:topic}]:null));
assert.deepEqual(byGroup('range','range-love'),[1,9]);
assert.deepEqual(byGroup('range','range-money'),[1,2]);
assert.deepEqual(byGroup('range','range-work'),[1,10]);
assert.deepEqual(byGroup('annual','annual-4'),[1,2,10]);
assert.deepEqual(byGroup('annual','annual-5'),[1,9]);
for(const groups of Object.values(S.catalog))for(const g of groups){
 const maps=byGroup(g.id);
 assert.ok(maps.length&&maps[0]===1&&maps.every(x=>S.maps.includes(x)));
 assert.equal(new Set(maps).size,maps.length);
}
console.log('PASS: 7 birth/timezone fixtures, leap-year/DST rejection, manual offset disambiguation, and 27 chapter map assignments.');

const tt0=Date.UTC(2027,0,1),HH=3600000;
const testSky={siderealLongitudeAt(k,t){const h=(t-tt0)/HH;if(k==='mercury')return 30.15-(h-6)**2*.02;if(k==='moon')return 359+h/2;return 10;}};
const curved=P.scanTransits(testSky,tt0,tt0+12*HH,0);
assert.deepEqual(Array.from(curved.events.filter(e=>e.key==='mercury'),e=>[e.type,e.direct]),[['ingress',true],['station',false],['ingress',false]]);
const wrap=curved.events.find(e=>e.key==='moon');assert.equal(wrap.from,11);assert.equal(wrap.to,0);
assert.equal(P.scanTransits(testSky,wrap.t-10,wrap.t,0).events.filter(e=>e.key==='moon').length,0);
assert.equal(P.scanTransits(testSky,wrap.t,wrap.t+10,0).events.filter(e=>e.key==='moon').length,1);
const ev=P.scanTransits(sb.Astro,tt0,tt0+365*24*HH,49);
assert.equal(ev.events.length,226);assert.equal(ev.events.filter(e=>e.type==='station').length,11);
assert.ok(ev.events.some(e=>e.key==='mercury'&&!e.direct&&e.type==='station'&&Math.abs(e.t-Date.parse('2027-02-09T17:35:45Z'))<2000));
for(const e of ev.events.filter(x=>x.type==='ingress')){
 const angle=t=>((sb.Astro.siderealLongitudeAt(e.key==='ketu'?'node':e.key,t)+(e.key==='ketu'?180:0))%360+360)%360;
 assert.equal(Math.floor(angle(e.t-2000)/30),e.from);
 assert.equal(Math.floor(angle(e.t+2000)/30),e.to);
 assert.equal(e.house,(e.to-1+12)%12+1);
}
const eventIx=S.section('forecast','range').topics.findIndex(t=>t.id==='range-events');
const pendingRows=E.forecast(sb,a,{...custom,transitEvents:()=>null,transitStatus:'جارٍ حساب تغيّرات العبور…'},'range',eventIx,F);
assert.equal(pendingRows[1][1],'جارٍ حساب تغيّرات العبور…');
assert.ok(E.forecast(sb,a,custom,'range',eventIx,F).some(r=>r[1].includes('الداشا النشطة')));
console.log('PASS: Gochar ingress, retrograde returns, stations, window bounds, active Dasha and worker-pending copy.');

const vr=annual.annual(), vrMap=sb.AqVedicChart.build(vr.chart,1);
assert.equal(vrMap.lagna,Math.floor(vr.chart.asc/30));
assert.ok(Math.abs(sb.Astro.d180(vrMap.items.find(q=>q.key==='sun').lon-a.adapter.chart(1).items.find(q=>q.key==='sun').lon))<0.0001);
assert.match(sb.AqVedicChart.svg(vrMap,'Varshaphala'),/vc-north/);
assert.match(sb.AqVedicChart.svgSouth(vrMap,'Varshaphala'),/vc-south/);
console.log('PASS: annual default is the actual sidereal solar return for the selected year.');

const gems=require('./studio-gems.js'),profileGems=gems.compare(F,a.adapter.shadbala());
assert.equal(profileGems.screen.length,7);assert.equal(profileGems.elements.reduce((n,x)=>n+x.count,0),7);
const neutralPair=P.pair(sb,a,b,true),addressPair=P.pair(sb,{...a,input:{...a.input,address:'feminine'}},{...b,input:{...b.input,address:'masculine'}},true);
assert.equal(JSON.stringify(neutralPair),JSON.stringify(addressPair));
console.log('PASS: stones view uses computed strengths; report addressing does not affect compatibility.');
