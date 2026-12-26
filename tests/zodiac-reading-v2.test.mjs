import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {SIGNS,PERIODS} from '../scripts/lib/forecast-navigation.mjs';
const read=p=>fs.readFileSync(new URL('../'+p,import.meta.url),'utf8');
test('48 forecast pages retain indexed canonicals, navigation and all 12 scoped illustrations',()=>{
 for(const [i,[sign]] of SIGNS.entries())for(const [period] of PERIODS){
  const path='/signs/'+sign+'/'+period+'/',html=read(path.slice(1)+'index.html');
  assert.ok(html.includes('rel="canonical" href="https://aqeeqastro.com'+path+'"'));
  const nav=html.match(/<nav class="aq-fw-picker aq-zr-rail"[\s\S]*?<\/nav>/)?.[0];
  assert.ok(nav);
  assert.equal((nav.match(/data-aq-fw-sign/g)||[]).length,12);
  assert.equal((nav.match(/aria-current="page"/g)||[]).length,1);
  assert.ok(nav.includes('href="'+path+'" aria-current="page"'));
  assert.ok(html.includes('/assets/images/zodiac-reading/'+(i+1)+'.svg'));
  assert.ok(read('assets/images/zodiac-reading/'+(i+1)+'.svg').includes('<svg'));
  assert.equal((html.match(/data-aq-zr-sky\b/g)||[]).length,1);
  assert.ok(html.includes('data-aq-zr-date'));
  assert.ok(html.includes('/signs/'+sign+'/'));
 }
});
test('current tropical calculations yield different house context for every sign and update with timestamp',()=>{
 const context=vm.createContext({Intl,Date,Math,Map,Set,console});
 context.self=context;context.window=context;
 context.importScripts=(...files)=>files.forEach(path=>vm.runInContext(read(path.slice(1).split('?')[0]),context,{filename:path}));
 context.postMessage=result=>{context.result=result;};
 vm.runInContext(read('assets/js/zodiac-reading-sky-worker.js'),context);
 const stamp=Date.UTC(2026,11,26,2);
 const results=[];
 for(let i=0;i<12;i++){
  context.onmessage({data:{stamp,index:i}});
  const value=context.result;
  assert.equal(value.stamp,stamp);
  assert.ok(value.cards?.length>=3);
  assert.ok(value.cards.some(c=>c.badge==='عبور ممتد'||c.badge==='زاوية ممتدة'||c.badge==='تراجع جارٍ'));
  results.push(value.cards[0].lead);
 }
 assert.equal(new Set(results).size,12);
 context.onmessage({data:{stamp:stamp+5*864e5,index:6}});
 assert.notEqual(context.result.cards[0].lead,results[6]);
 context.onmessage({data:{stamp:NaN,index:6}});
 assert.ok(context.result.error);
});
test('native trait pages carry an explicit direct link to their own daily forecast',()=>{
 for(const [sign] of SIGNS){
  const html=read('signs/'+sign+'/index.html');
  assert.ok(html.includes('class="aq-zr-traits-link" href="/signs/'+sign+'/today/"'));
  assert.ok(html.includes('class="aq-tp-title"'));
  assert.ok(html.includes('rel="canonical" href="https://aqeeqastro.com/signs/'+sign+'/"'));
 }
});

test('every forecast has a direct live-sky shortcut target and its shared runtime creates the link',()=>{
 const code=read('assets/js/zodiac-reading-v2.js');
 assert.ok(code.includes("jump.href='#aq-zr-sky-title'"));
 for(const [sign] of SIGNS)for(const [period] of PERIODS)assert.ok(read('signs/'+sign+'/'+period+'/index.html').includes('id="aq-zr-sky-title"'));
});
