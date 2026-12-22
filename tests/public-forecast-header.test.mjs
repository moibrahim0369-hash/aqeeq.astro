import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
const read=p=>fs.readFileSync(new URL('../'+p,import.meta.url),'utf8');
const signs='aries taurus gemini cancer leo virgo libra scorpio sagittarius capricorn aquarius pisces'.split(' '),periods=['today','week','month','year'];
test('all 48 searchable forecast pages use the approved header and their original canonical',()=>{
 const paths=['assets/css/public-forecast-header.css','assets/js/public-forecast-header.js'];
 const assets=paths.map(p=>p+'?v=sha256-'+createHash('sha256').update(read(p)).digest('hex').slice(0,16));
 for(const sign of signs)for(const period of periods){const route=`signs/${sign}/${period}/`;const h=read(route+'index.html');const header=h.match(/<!-- aq-public-shell:start -->[\s\S]*?<!-- aq-public-shell:end -->/)[0];assert.ok(header.includes('aq-public-forecast-header'),route);assert.ok(header.includes('aq-public-bell'),route);assert.ok(header.includes('class="aq-strip-search"'),route);assert.ok(header.includes('بحث'),route);assert.ok(!header.includes('class="aq-strip-search" href="/all-pages/"'),route);assert.ok(h.includes('rel="canonical" href="https://aqeeqastro.com/'+route+'"'),route);for(const asset of assets)assert.ok(h.includes('/'+asset),route+' '+asset);assert.ok(h.includes('data-way-period="'+period+'" data-way-sign="'+sign+'"'),route);for(const p of periods)assert.ok(h.includes('/signs/'+sign+'/'+p+'/'),route+' '+p);}
 assert.ok(!read('signs/libra/index.html').includes('public-forecast-header.css'));
 assert.ok(!read('index.html').includes('public-forecast-header.css'));
});
