const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
let clock=Date.parse('2026-12-11T21:59:30Z');
class DateSim extends Date { static now(){return clock;} }
let guideMoves=0;
const guide={id:'td-sign-forecasts'};
const host={innerHTML:'',querySelector:s=>s==='#td-vedic'?{before(node){assert.equal(node,guide);guideMoves++;}}:null};
const document={readyState:'loading',getElementById:id=>id==='aq-today'?host:id===guide.id?guide:null,addEventListener(){}};
const sb={Date:DateSim,Intl,document,localStorage:{setItem(){}},console};sb.window=sb;vm.createContext(sb);
for(const f of ['astronomy.min.js','assets/js/astro-engine.js','assets/js/aqeeq-lifepath-core.js','assets/js/aq-today.js']){
 let src=fs.readFileSync(f,'utf8');
 if(f.endsWith('/aq-today.js')) src=src.replace('window.AqToday = { build:', 'window.AqToday = { draw: draw, tick: tick, read: function(){return state;}, build:');
 vm.runInContext(src,sb,{filename:f});
}
const a=sb.AqToday, cairo={name:'القاهرة',country:'مصر',lat:30.0444,lon:31.2357,tz:'Africa/Cairo'}, berlin={name:'برلين',country:'ألمانيا',lat:52.52,lon:13.405,tz:'Europe/Berlin'};
a.draw(cairo);let d=a.read();assert.equal(d.d,11);assert.equal(d.rows.length,24);assert.equal(d.current.part,'night');
assert.ok(host.innerHTML.includes('id="td-vedic"')&&host.innerHTML.includes('id="td-western"')&&host.innerHTML.includes('id="td-hours"'));
assert.ok(host.innerHTML.includes('من قراءة اليوم القمري') && host.innerHTML.includes('من قراءة طور القمر'));
assert.ok(!/لا وعد|ليست حكمًا|قراءة رمزية/.test(host.innerHTML));
assert.ok(host.innerHTML.indexOf('الساعة الفلكية الآن') < host.innerHTML.indexOf('الشروق <b>'));
assert.ok(host.innerHTML.includes('href="#td-hours-day"') && host.innerHTML.includes('href="#td-hours-night"'));
assert.equal([...host.innerHTML.matchAll(/class="h-row/g)].length,24);
assert.equal([...host.innerHTML.matchAll(/class="h-row cur"/g)].length,1);
assert.equal(guideMoves,1);
const before=d.current.from;
clock+=60000;a.tick();d=a.read();assert.equal(d.d,12);assert.equal(d.current.part,'prevnight');assert.ok(Math.abs(before-d.current.from)<1000);assert.ok(host.innerHTML.includes('قبل شروق اليوم'));assert.equal(guideMoves,2);
clock=d.current.to+1000;const oldStart=d.current.from;a.tick();assert.ok(a.read().current.from>oldStart);
clock=d.sunrise+1000;a.tick();assert.equal(a.read().current.part,'day');assert.equal(a.read().current.planet,'saturn');
const b=a.build(berlin,clock);assert.notEqual(b.sunrise,d.sunrise);assert.equal(b.rows.length,24);
console.log('Verified city-specific hours, midnight turnover, pre-dawn update, and handoff at sunrise using the actual astronomy engine.');
