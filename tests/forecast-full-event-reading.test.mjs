import fs from 'node:fs';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
const read = p => fs.readFileSync(new URL('../' + p, import.meta.url), 'utf8');
const readSource = read('assets/js/home-daily-moonly.js');
const bundle = read('assets/js/aq-bundle-9-50c9c07729.js');
const now = Date.parse('2026-12-18T12:00:00+02:00');

function browser(pathname = '/daily-horoscope/') {
  const c = vm.createContext({Intl,URLSearchParams,location:{pathname,search:'',hash:'#signs'},setInterval:()=>0,setTimeout:()=>0,
    document:{getElementById:()=>null,body:{}},MutationObserver:class {observe() {}}});
  c.window=c;
  c.addEventListener=()=>{};
  c.AqDay={get:()=>now,set:()=>{},on:()=>{},isSet:()=>false};
  for(const file of ['astronomy.min.js','assets/js/astro-engine.js','assets/js/forecast-constellations.js','assets/js/transit-articles.js','assets/js/forecast-day-highlights.js','assets/js/home-forecast-context.js']){
    vm.runInContext(read(file),c,{filename:file});
  }
  vm.runInContext(readSource.replace('  function startForecastMount() {',
    '  window.testHighlights = highlightItems; return; function startForecastMount() {'),c);
  return c;
}
test('forecast event reader source stays in sync with served bundle', () => {
  const marker = '  function eventReadingParts(';
  for (const token of ['          eventReading: function (source,includeBase,includeLibrary)',marker]) {
    const section = x => x.slice(x.indexOf(token),x.indexOf('\n  function highlightItems(',x.indexOf(token)));
    assert.ok(section(readSource).length > 100);
    assert.equal(section(readSource), section(bundle));
  }
});
test('exact Moon–Saturn highlight uses the original multi-section reading without changing the card preview', () => {
  const c=browser(), e=c.AqDayHighlights.events(now,7).find(v=>v.i===0 && v.j===6 && v.degree===0);
  assert.ok(e);
  const scope=c.AqHomeForecastCards(7);
  const base=scope.eventReading(e,true,false);
  assert.match(base,/طاقتها العامة اليوم/);
  assert.match(base,/أثرها على طالع العقرب/);
  assert.match(base,/ماذا تفعل/);
  assert.equal(scope.eventReading(e,false,true),'');
  const short=c.testHighlights(now,7).find(x=>x.source===e);
  const long=c.testHighlights(now,7,short.event).find(x=>x.source===e);
  assert.equal(short.lead,long.lead);
  assert.ok(long.more.length > short.more.length + 4);
  assert.equal(c.AqDay.get(),now);
});
test('late-loaded aspect library is matched by exact pair and angle, not its preview', () => {
  const c=browser(), e=c.AqDayHighlights.events(now,7).find(v=>v.i===1 && v.j===5 && v.degree===120);
  assert.ok(e);
  const scope=c.AqHomeForecastCards(7);
  assert.equal(scope.eventReading(e,false,true),'');
  c.AqAspLib={get(key){assert.equal(key,'sun|jupiter|trine');return {t:['<قراءة أصلية>','فقرة إضافية.'],q:'سؤالها؟'};}};
  const text=scope.eventReading(e,false,true);
  assert.match(text,/&lt;قراءة أصلية&gt;/);
  assert.match(text,/فقرة إضافية/);
  assert.match(text,/سؤالها/);
  assert.doesNotMatch(scope.eventReading(e,true,false),/فقرة إضافية/);
});
test('planet ingress uses its selected sign house and appends only the available original text', () => {
  const c=browser();
  const e={kind:'ingress',i:0,to:0,at:Date.parse('2026-12-17T17:00:00+02:00')};
  const scope=c.AqHomeForecastCards(7);
  const row=Array(12).fill('');
  row[5]='النص الأصلي لهذا البيت.';
  c.AqReadings={TR:{moon:row}};
  const out=scope.eventReading(e,true,false);
  assert.match(out,/أثره على طالع العقرب/);
  assert.match(scope.eventReading(e,false,true),/النص الأصلي لهذا البيت/);
  assert.doesNotMatch(out,/النص الأصلي لهذا البيت/);
});
