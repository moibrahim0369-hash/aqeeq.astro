const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const site = process.env.AQ_ENGINE_DIR || path.join(__dirname, '..');
const sandbox = vm.createContext({console, location:{hash:''}, document: {readyState:'loading', addEventListener(){}}});
sandbox.window = sandbox;
for (const file of ['astronomy.min.js','assets/js/astro-engine.js']) {
  vm.runInContext(fs.readFileSync(path.join(site,file),'utf8'),sandbox,{filename:file});
}
vm.runInContext(fs.readFileSync(path.join(__dirname,'../assets/js/aq-today.js'),'utf8'),sandbox,{filename:'aq-today.js'});
const api = sandbox.AqToday;
const cycle = ['saturn','jupiter','mars','sun','venus','mercury','moon'];
const weekdays = ['sun','moon','mars','mercury','jupiter','venus','saturn'];
const city = name => api.CITIES.find(c=>c.en===name);
function dayFixture(name,sample,first) {
  const c=city(name),d=api.build(c,Date.parse(sample));
  assert.equal(d.rows.length,24);
  assert.equal(d.rows[0].planet,first);
  assert.equal(d.rows[0].from,d.sunrise);
  assert.equal(d.rows[11].to,d.sunset);
  assert.equal(d.rows[12].from,d.sunset);
  assert.equal(d.rows[23].to,d.nextSunrise);
  const localHour=new Intl.DateTimeFormat('en-GB',{timeZone:c.tz,hour:'2-digit',hourCycle:'h23'});
  assert(Number(localHour.format(d.sunrise))<10);
  assert(Number(localHour.format(d.sunset))>=15);
  for (let i=0;i<24;i++) {
    const row=d.rows[i];
    assert.equal(row.planet,cycle[(cycle.indexOf(first)+i)%7]);
    if(i>0) assert.equal(d.rows[i-1].to,row.from);
    assert.equal(api.activeHour(d.rows,row.from).planet,row.planet);
    assert.equal(api.activeHour(d.rows,row.to)?.planet,d.rows[i+1]?.planet);
    assert.equal(api.activeHour(d.rows,row.from+(row.to-row.from)/2).part,i<12?'day':'night');
  }
  for(const event of d.upcoming) {
    const before=api.skyAt(event.at-4000),after=api.skyAt(event.at+4000);
    assert.notEqual(before[event.kind],after[event.kind]);
  }
  return d;
}
const saturday=dayFixture('Cairo','2026-12-19T12:00:00Z','saturn');
const fridayLate=api.build(city('Cairo'),saturday.sunrise-15*60000);
assert.equal(fridayLate.current.part,'prevnight');
assert.equal(fridayLate.current.i,12);
assert.equal(fridayLate.current.planet,cycle[(cycle.indexOf(weekdays[5])+23)%7]);
assert.equal(api.build(city('Cairo'),saturday.sunrise).current.planet,'saturn');
assert.equal(api.build(city('Cairo'),saturday.sunrise).current.part,'day');
assert.equal(api.build(city('Cairo'),saturday.sunset).current.part,'night');

const thursday=dayFixture('Cairo','2026-12-17T12:00:00Z','jupiter');
assert.equal(api.build(city('Cairo'),thursday.sunrise).current.planet,'jupiter');
const berlinWinter=dayFixture('Berlin','2026-12-19T12:00:00Z','saturn');
const berlinSummer=dayFixture('Berlin','2026-06-20T12:00:00Z','saturn');
assert(berlinSummer.sunset-berlinSummer.sunrise > berlinWinter.sunset-berlinWinter.sunrise);
const sameInstant=Date.parse('2026-12-17T06:00:00Z');
assert.notEqual(api.build(city('Cairo'),sameInstant).sunrise,api.build(city('Berlin'),sameInstant).sunrise);
assert.equal(city('Muharraq').tz,'Asia/Bahrain');
assert.equal(city('Muharraq').lat,26.25722);
const polar=api.build({name:'Longyearbyen',lat:78.22,lon:15.65,tz:'Arctic/Longyearbyen'},Date.parse('2026-12-19T12:00:00Z'));
assert.equal(polar.rows.length,0);
assert.equal(polar.current,null);
assert(Number.isInteger(polar.sky.sign));
console.log('Hora: boundaries, succession, location, seasonal hours, and real lunar transitions passed.');
