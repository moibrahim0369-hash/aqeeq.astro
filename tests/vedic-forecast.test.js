const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=process.env.AQ_ENGINE_DIR||path.join(__dirname,'..');
const s=vm.createContext({Date});s.window=s;
for(const f of ['astronomy.min.js','assets/js/astro-engine.js'])vm.runInContext(fs.readFileSync(path.join(root,f),'utf8'),s,{filename:f});
const E=require('../assets/js/vedic-forecast-engine.js')(s.Astro,s.Astronomy);
assert.equal(E.fromKey('2027-02-29'),null);
assert(E.fromKey('2028-02-29'));
assert.equal(E.fromKey('2101-01-01'),null);
assert.equal(E.range('2026-12-19','week').start.toISOString().slice(0,10),'2026-12-19');
const fixtures=[
  ['1900-06-02','today',9],['2026-12-14','today',9],['2026-12-15','today',9],
  ['2027-01-03','week',9],['2028-02-29','month',9],['2027-04-04','year',4],['2099-12-31','year',4],['2100-12-30','year',4]
];
for(const [date,period,planets] of fixtures){
  const sample=E.samples(date,period);
  let distinct=new Set;
  for(let sign=0;sign<12;sign++){
    const r=E.read(sign,sample);
    assert.equal(r.areas.length,9);assert.equal(r.positions.length,planets);
    assert.deepEqual(E.read(sign,sample),r);
    r.positions.forEach(p=>{assert.equal(p.house,E.house(p.sg,sign));assert(p.house>=1&&p.house<=12);});
    r.changes.forEach(x=>{
      assert.equal(Math.floor(E.transit(x.key,x.at+3000)/30),x.sg);
      assert.notEqual(Math.floor(E.transit(x.key,x.at-3000)/30),x.sg);
      assert.equal(E.house(x.sg,sign),x.house);
      const local=E.localKey(x.at,r.city);
      if(period!=='today')assert(local>=r.start&&local<=r.end);
    });
    distinct.add(JSON.stringify([r.overall,...r.areas.map(a=>[a.level,a.reason?.house])]));
  }
  assert(distinct.size>8);
}
const bx=E.samples('2027-06-08','year');
assert.equal(bx.samples.length,48);
assert.equal(bx.start,'2027-01-01');assert.equal(bx.end,'2027-12-31');
assert.notDeepEqual(E.read(1,bx).changes,E.read(1,E.samples('2028-06-08','year')).changes);
const d=E.samples('2026-12-19','today');
const moon=d.samples[0].planets.moon;
const  eighth=E.read((moon.sg+5)%12,d);
assert.equal(eighth.positions.find(x=>x.key==='moon').house,8);
assert(eighth.overall>=3&&eighth.special.some(text=>text.includes('تشاندراشتاما')));
const rahu=d.samples[0].planets.node,ketu=d.samples[0].planets.ketu;
assert(Math.abs(Math.abs(rahu.lon-ketu.lon)-180)<1e-8);
const northern={name:'مدينة قطبية',tz:'Arctic/Longyearbyen',lat:78.2,lon:15.6};
assert.equal(E.samples('2026-12-19','today',northern).first.sunrise,false);
console.log('96 sign/period cases, ephemeris crossings, leap dates and polar fallback passed.');
