import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import {test} from 'node:test';
const source=fs.readFileSync(new URL('../assets/js/sky-aspect-library.js',import.meta.url),'utf8');

function fake(read) {
  let now=Date.parse('2026-12-18T16:00:00Z');
  const calls=[], events=[];
  const window={AqLockFile(path){calls.push(path);return read(path,calls.length);}};
  const document={readyState:'complete',getElementById:()=>null,querySelectorAll:()=>[],dispatchEvent(e){events.push(e.type);}};
  vm.runInNewContext(source,{window,document,Date:{now:()=>now},Event:class {constructor(type){this.type=type;}}});
  return {api:window.AqAspLib,calls,events,advance(ms){now+=ms;}};
}
const wait=()=>new Promise(setImmediate);
test('loading Sky does not prefetch all aspect groups; opening Sun–Moon loads the Moon group once',async()=>{
  const key='sun|moon|sext';
  const f=fake((path)=>path.endsWith('stages.json')?{soft:{tight:['مرحلة']}}:{[key]:{t:['القراءة الأصلية.'],q:'سؤالها؟'}});
  assert.deepEqual(f.calls,[]);
  assert.equal(f.api.get(key,false),null);
  assert.equal(f.api.get(key,true,true),null);
  f.api.get(key,true,true);
  await wait();
  assert.deepEqual(f.calls,['sky-aspects/stages.json','sky-aspects/moon.json']);
  assert.equal(f.api.get(key).t[0],'القراءة الأصلية.');
  assert.ok(f.events.includes('aq:sky-aspects-ready'));
});
test('a busy/missing group does not register as loaded, and retry needs a later open',async()=>{
  const pair='sun|jupiter|trine';
  const f=fake((_,n)=>n===1?null:{[pair]:{t:['نص مطابق.']}});
  f.api.get(pair);
  await wait();
  f.api.get(pair);
  await wait();
  assert.equal(f.api.ready(),false);
  assert.equal(f.calls.length,1);
  f.advance(31000);
  await wait();
  assert.equal(f.calls.length,1);
  f.api.get(pair);
  await wait();
  assert.equal(f.calls.length,2);
  assert.equal(f.api.get(pair).t[0],'نص مطابق.');
});
test('wrong keys and locked payloads are not rendered',async()=>{
  const f=fake(()=>({locked:true,'uranus|neptune|sext':{t:['محتوى مقيد']}}));
  assert.equal(f.api.get('sun|../../|square'),null);
  assert.deepEqual(f.calls,[]);
  f.api.get('uranus|neptune|sext');
  await wait();
  assert.equal(f.api.get('uranus|neptune|sext'),null);
  assert.equal(f.events.length,0);
});
