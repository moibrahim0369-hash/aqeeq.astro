import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
const read=p=>fs.readFileSync(new URL('../'+p,import.meta.url),'utf8');
test('native Sky first-party consent loads early once, preserving prior consent decisions',()=>{
 const s=read('assets/analytics/consent-early.js');const h=createHash('sha256').update(s).digest('hex').slice(0,16);
 for(const path of ['live-sky/','live-sky/moon-today/','live-sky/transits/','live-sky/retrogrades/','live-sky/planets/jupiter/']){
  const page=read(path+'index.html');const tag='<script async data-aq-analytics="1" src="/assets/analytics/consent-early.js?v=sha256-'+h+'"></script>';
  assert.ok(page.includes('<head>'+tag),path);assert.equal(page.split(tag).length,2,path);
 }
 assert.ok(s.includes("const key = 'aq.analytics.preference.v1'"));
 assert.ok(s.includes("if (frame || choice !== 'yes') return;"));
 assert.ok(s.includes("const accept = button('موافق', () => set('yes'))"));
 assert.ok(s.includes("const refuse = button('رفض', () => set('no'))"));
 assert.ok(s.includes("if (document.body) init();"));
 assert.ok(s.includes("document.addEventListener('DOMContentLoaded', ready, {once:true})"));
 assert.ok(s.includes("window.top !== window"));
 assert.ok(!read('index.html').includes('consent-early.js'));
});
