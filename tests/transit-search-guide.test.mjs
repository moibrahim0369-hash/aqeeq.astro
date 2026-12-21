import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {addTransitSearchGuide} from '../scripts/lib/transit-search-guide.mjs';
const data=JSON.parse(fs.readFileSync(new URL('../scripts/transit-search-data.json',import.meta.url),'utf8'));
const read=p=>fs.readFileSync(new URL('../'+p,import.meta.url),'utf8');
test('120 transit URLs preserve canonical and duration; 119 enriched, Aries pilot stays untouched',()=>{for(const p of Object.keys(data.planets))for(const s of Object.keys(data.signs)){const slug=p+'-in-'+s,h=read('transits/'+slug+'/index.html');assert.ok(h.includes('href="https://aqeeqastro.com/transits/'+slug+'/"'));assert.match(h,/<b>المدة:<\/b>\s*[^<]+/);if(slug!=='neptune-in-aries'){assert.ok(h.includes('id="aq-transit-search-guide"'));assert.ok(h.includes('/live-sky/transits/'));}}});
test('planet pages link to all 12 archive URLs and show duration',()=>{for(const p of Object.keys(data.planets)){const h=read('live-sky/'+(p==='moon'?'moon-today':'planets/'+p)+'/index.html');assert.ok(h.includes('id="aq-planet-duration"'));for(const s of Object.keys(data.signs))assert.ok(h.includes('/transits/'+p+'-in-'+s+'/'));}});
test('Cancer historical context, Pisces period and guide idempotence',()=>{const h=read('transits/neptune-in-cancer/index.html');assert.match(h,/1901 إلى 1916/);assert.match(h,/طالع الحمل/);assert.match(read('transits/neptune-in-pisces/index.html'),/2026-01-26/);const seed='<nav class="o">';const t={planet:'neptune',sign:'cancer'};const out=addTransitSearchGuide(seed,t);assert.equal(addTransitSearchGuide(out,t),out);assert.equal(addTransitSearchGuide(seed,{...t,guide:{}}),seed);});
