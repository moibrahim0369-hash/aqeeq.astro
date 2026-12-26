import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {SIGNS} from '../scripts/lib/forecast-navigation.mjs';
const read=p=>fs.readFileSync(new URL('../'+p,import.meta.url),'utf8');
const names=['الأول','الثاني','الثالث','الرابع','الخامس','السادس','السابع','الثامن','التاسع','العاشر','الحادي عشر','الثاني عشر'];
// Astrodienst tropical ephemeris, 2027: https://www.astro.com/swisseph/ae/2000/ae_2027.htm
// Mars retrograde station January 10, Virgo-to-Leo February 21, direct April 1, Virgo re-entry May 14.
// Use the existing site's actual ephemeris and verify the sign and direction on either side of each date.
test('tropical Mars moves from Virgo to Leo during the 2027 retrograde interval',()=>{
 const ctx=vm.createContext({Date,Math,console});
 ctx.window=ctx;ctx.self=ctx;
 for(const script of ['astronomy.min.js','assets/js/astro-engine.js'])vm.runInContext(read(script),ctx);
 function lon(ms){const a=ctx.Astro,jd=a.jdFromMs(ms);return (a.lonOf('mars',jd+a.deltaT(a.yearOf(jd))/86400)+360)%360;}
 const stamp=date=>Date.parse(date);
 const sign=ms=>Math.floor(lon(ms)/30);
 const speed=ms=>lon(ms+3600000)-lon(ms-3600000);
 assert.equal(sign(stamp('2027-01-10T00:00:00Z')),5);
 assert.ok(speed(stamp('2027-01-10T00:00:00Z'))>0);
 assert.ok(speed(stamp('2027-01-11T00:00:00Z'))<0);
 assert.equal(sign(stamp('2027-02-21T00:00:00Z')),5);
 assert.equal(sign(stamp('2027-02-22T00:00:00Z')),4);
 assert.ok(speed(stamp('2027-02-22T00:00:00Z'))<0);
 assert.equal(sign(stamp('2027-04-01T00:00:00Z')),4);
 assert.ok(speed(stamp('2027-04-01T00:00:00Z'))<0);
 assert.ok(speed(stamp('2027-04-02T00:00:00Z'))>0);
 assert.equal(sign(stamp('2027-05-14T00:00:00Z')),4);
 assert.equal(sign(stamp('2027-05-15T00:00:00Z')),5);
});
test('all twelve annual pages name both applicable solar houses and the actual three dates',()=>{
 for(const [i,[slug]] of SIGNS.entries()){
  const html=read('signs/'+slug+'/year/index.html');
  const virgo=names[(5-i+12)%12],leo=names[(4-i+12)%12];
  const expected='المريخ يبدأ السنة في العذراء في بيتك '+virgo+'، ويتراجع فيها من 10 يناير حتى 21 فبراير، ثم يعود متراجعًا إلى الأسد في بيتك '+leo+' حتى يستأنف حركته المباشرة في 1 أبريل';
  assert.ok(html.includes(expected),slug);
  assert.ok(html.includes('rel="canonical" href="https://aqeeqastro.com/signs/'+slug+'/year/"'),slug);
  assert.ok(html.includes('data-aq-zr-sky'),slug);
  assert.ok(!html.includes('التهاب'),slug+' must not predict a medical condition');
  assert.doesNotMatch(html,/المريخ يرجع في بيتك [^،.]+ من 10 يناير إلى 1 أبريل/u,slug);
 }
});
