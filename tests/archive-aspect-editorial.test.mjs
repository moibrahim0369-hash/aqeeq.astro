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

test('horoscope modal hydration loads only the mounted pair and ignores a switched card',async()=>{
  const card=(key)=>({dataset:{aqEventAspect:key,aqReadingStyle:'horoscope'},hidden:true,isConnected:true,
    replaceChildren(x){this.children=x.children;}});
  const old=card('sun|jupiter|trine'), next=card('sun|neptune|square'), calls=[];
  const responses={ 'sun|jupiter|trine':{t:['النص الأول']}, 'sun|neptune|square':{t:['النص الثاني']} };
  const node=tag=>({tag,children:[],appendChild(x){this.children.push(x);}});
  const document={querySelector:()=>null,createDocumentFragment:()=>node('fragment'),createElement:node};
  let release;
  const window={AqLockFile(path){calls.push(path);return new Promise(r=>{release=r;});}};
  vm.runInNewContext(source,{window,document});
  assert.equal(calls.length,0);
  const a=window.AqForecastEventEditorial.load(old),b=window.AqForecastEventEditorial.load(next);
  await new Promise(setImmediate);
  assert.deepEqual(calls,['sky-aspects/sun.json']);
  old.isConnected=false;
  release(responses);
  await Promise.all([a,b]);
  assert.equal(old.hidden,true);
  assert.equal(next.hidden,false);
  assert.deepEqual(next.children.map(e=>[e.tag,e.className,e.textContent]),[
    ['h4','sgday-section','قراءة الزاوية من مكتبة عقيق'],['p','swp-read','النص الثاني']]);
  await window.AqForecastEventEditorial.load(next);
  assert.equal(calls.length,1);
});

test('daily forecast waits for the modal clone and uses its correct angle',async()=>{
  const read=p=>fs.readFileSync(new URL('../'+p,import.meta.url),'utf8');
  const code=read('assets/js/signs-native-forecasts.js').split('  function eventAspectPair')[1].split('\n  function ')[0];
  const H={bodyKey:i=>['moon','sun','mercury','venus','mars','jupiter','saturn','uranus','neptune','pluto'][i]};
  const run=e=>vm.runInNewContext('function eventAspectPair'+code+';eventAspectPair(e)',{window:{AqDayHighlights:H},e});
  assert.equal(run({kind:'aspect',i:1,j:5,degree:120}),'sun|jupiter|trine');
  assert.equal(run({kind:'aspect',i:0,j:4,degree:300}),'moon|mars|sext');
  assert.equal(run({kind:'ingress',i:0}),'');
  const html=read('daily-horoscope/index.html');
  const editorial=html.search(/<script\b[^>]*\bsrc="\/assets\/js\/forecast-event-editorial\.js(?:\?[^"]*)?"/);
  const controller=html.search(/<script\b[^>]*\bsrc="\/assets\/js\/signs-native-forecasts\.js(?:\?[^"]*)?"/);
  assert.ok(editorial>=0 && controller>editorial,'the forecast editorial loader must precede the native forecast controller');
});
