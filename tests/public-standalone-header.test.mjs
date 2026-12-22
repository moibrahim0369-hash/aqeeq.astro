import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const read=p=>fs.readFileSync(new URL('../'+p,import.meta.url),'utf8');
test('all standalone library, Today and guide routes keep one global header',()=>{
 const paths=[...['','diary/','energy/','family/','lifepath/','relations/','secrets/'].map(s=>'library/'+s+'index.html'),'today/index.html','vedic-maps/index.html','2027/index.html','chinese-zodiac/index.html'];
 for(const p of paths){const h=read(p);assert.equal((h.match(/aq-public-shell:start/g)||[]).length,1,p);assert.ok(h.includes('aq-public-forecast-header')&&h.includes('aq-public-bell')&&h.includes('public-standalone-header.css'),p);assert.ok(!h.includes('class="lb-top"')&&!h.includes('class="td-bar"'),p);assert.ok(h.includes('<main')&&h.includes('rel="canonical"'),p);}
});
