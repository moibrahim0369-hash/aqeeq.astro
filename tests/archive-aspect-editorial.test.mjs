import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import {test} from 'node:test';
const source=fs.readFileSync(new URL('../assets/js/forecast-event-editorial.js',import.meta.url),'utf8');

async function load(key,file) {
  function node() {return {children:[],appendChild(x){this.children.push(x);}};}
  const section={dataset:{aqEventAspect:key},hidden:true,isConnected:true,replaceChildren(x){this.children=x.children;}};
  const calls=[];
  const document={querySelector(){return section;},createDocumentFragment:node,createElement:node};
  const window={AqLockFile:async(path)=>{calls.push(path);return file;}};
  vm.runInNewContext(source,{window,document});
  await new Promise(setImmediate);
  return {section,calls};
}
test('archived event adds matching original text only through the existing access service', async()=>{
  const key='moon|saturn|conj';
  const {section,calls}=await load(key,{[key]:{t:['<script>يبقى نصًا</script>'],q:'سؤال أصلي؟'}});
  assert.deepEqual(calls,['sky-aspects/moon.json']);
  assert.equal(section.hidden,false);
  assert.deepEqual(section.children.map(c=>c.textContent),['قراءة الزاوية من مكتبة عقيق','<script>يبقى نصًا</script>','سؤال للتأمل','سؤال أصلي؟']);
});
test('locked, absent and unrelated payloads never reveal a new section or remove the public base',async()=>{
  for(const payload of [null, {locked:true, 'sun|jupiter|trine':{t:['hidden']}}, {'sun|saturn|trine':{t:['unrelated']}}]){
    const {section,calls}=await load('sun|jupiter|trine',payload);
    assert.deepEqual(calls,['sky-aspects/sun.json']);
    assert.equal(section.hidden,true);
    assert.equal(section.children,undefined);
  }
  assert.deepEqual((await load('sun|../../|trine',{})).calls,[]);
});
