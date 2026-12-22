import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import { SIGNS, PERIODS, signCalendarLink } from '../scripts/lib/forecast-navigation.mjs';
const read = file => fs.readFileSync(new URL('../'+file,import.meta.url),'utf8');
test('calendar has its own indexable HTML, and all period links avoid unnecessary sign queries',()=>{
  const html=read('today/index.html');
  assert.match(html,/rel="canonical" href="https:\/\/aqeeqastro\.com\/today\/"/);
  assert.match(html,/name="robots" content="index,follow/);
  assert.doesNotMatch(html,/location\.replace|noindex/i);
  assert.match(html,/<\/div>\s*<article class="aq-editorial-guide[^"]*" aria-labelledby="td-guide-title">/);
  assert.match(read('sitemap.xml'),/<loc>https:\/\/aqeeqastro\.com\/today\/<\/loc>/);
  for(const [slug] of SIGNS) for(const [period] of PERIODS) {
    const raw=read('signs/'+slug+'/'+period+'/index.html');
    assert.ok(raw.includes(signCalendarLink(slug)));
    assert.ok(!raw.includes('/today/?sign='));
  }
  assert.match(read('forecast-reading/index.html'),/name="robots" content="noindex/i);
});
test('transient links remain functional and canonical reading links remain followable',()=>{
  const origin='https://aqeeqastro.com';
  function anchor(path){
    const rel=new Set();
    return {href:origin+path,dataset:{},relList:{contains:x=>rel.has(x),add:x=>rel.add(x),remove:x=>rel.delete(x)},setAttribute(k,v){if(k==='href')this.href=new URL(v,origin).href;},matches(){return true;},querySelectorAll(){return [];},rel};
  }
  const fallback=anchor('/forecast-reading/?kind=editorial&sign=aries&at=1797638401161&event=b-darkroom');
  const event=anchor('/forecast-reading/?kind=highlight&sign=aries&at=1797638401161&event=aspect');
  const daily=anchor('/forecast-reading/?kind=daily&sign=aries&at=1797638401161');
  const oldSky=anchor('/transits/now/?at=1797638401161&t=w-moon');
  let mutation;
  const doc={body:{},querySelectorAll:()=>[fallback,event,daily,oldSky]};
  const sandbox={URL,location:{origin},document:doc,window:{AqForecastEventURL:()=>'/signs/aries/events/2026-12-19/moon-square-mars/'},MutationObserver:class{constructor(cb){mutation=cb;}observe(){}}};
  vm.runInNewContext(read('assets/js/reader-route-links.js'),sandbox);
  assert.equal(fallback.href,origin+'/forecast-reading/?kind=editorial&sign=aries&at=1797638401161&event=b-darkroom');
  assert.ok(fallback.rel.has('nofollow')&&oldSky.rel.has('nofollow')&&daily.rel.has('nofollow'));
  assert.equal(daily.href,origin+'/signs/aries/today/?at=1797638401161');
  assert.equal(event.href,origin+'/signs/aries/events/2026-12-19/moon-square-mars/');
  assert.ok(!event.rel.has('nofollow'));
  fallback.href=origin+'/articles/taurus-myth/';
  mutation([{type:'attributes',target:fallback}]);
  assert.ok(!fallback.rel.has('nofollow'));
});
