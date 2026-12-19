import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import {test} from 'node:test';
const retry=fs.readFileSync(new URL('../assets/js/live-sky-aspect-retry.js',import.meta.url),'utf8');
const html=fs.readFileSync(new URL('../live-sky/index.html',import.meta.url),'utf8');
const key='sun|jupiter|trine', path='sky-aspects/sun.json';
function fake(reply) {
  let open=true;
  const calls=[], timers=[];
  const window={AqLockFile(p){calls.push(p);return reply(p,calls.length);},AqAspLib:{get:()=>null}};
  const document={querySelector:()=>open?{}:null};
  vm.runInNewContext(retry,{window,document,setTimeout:(fn,ms)=>timers.push({fn,ms})});
  return {window,calls,timers,close(){open=false;}};
}
const tick=()=>new Promise(setImmediate);
test('the page scopes the helper to Live Sky, after the native library',()=>{
  assert.ok(html.indexOf('aq-bundle-7-7c0095ea3d.js')<html.indexOf('live-sky-aspect-retry.js'));
  assert.equal((html.match(/live-sky-aspect-retry\.js/g)||[]).length,1);
});
test('one transient retry restores the reading without closing the sheet',async()=>{
  const f=fake((_,i)=>i===1?null:{exact:'original reading'});
  f.window.AqAspLib.get(key,true,true);
  const promise=f.window.AqLockFile(path);
  await tick();
  assert.deepEqual(f.calls,[path]);
  assert.equal(f.timers[0].ms,2500);
  f.timers.shift().fn();
  assert.equal((await promise).exact,'original reading');
  assert.deepEqual(f.calls,[path,path]);
});
test('closed or switched reader does not retry',async()=>{
  for (const change of [f=>f.close(),f=>f.window.AqAspLib.get('moon|venus|sext',true,true)]) {
    const f=fake(()=>null);
    f.window.AqAspLib.get(key,true,true);
    const promise=f.window.AqLockFile(path);
    await tick(); change(f); f.timers.shift().fn();
    assert.equal(await promise,null);
    assert.deepEqual(f.calls,[path]);
  }
});
test('no retries for locks, summaries, unrelated paths, or a second failure',async()=>{
  for (const value of [{locked:true},{hook:'summary'}]) {
    const f=fake(()=>value);
    f.window.AqAspLib.get(key,true,true);
    assert.equal(await f.window.AqLockFile(path),value);
    assert.equal(f.timers.length,0);
  }
  const f=fake(()=>null);
  f.window.AqAspLib.get(key,true,true);
  assert.equal(await f.window.AqLockFile('interpretations/other.json'),null);
  assert.equal(f.timers.length,0);
  const req=f.window.AqLockFile(path);
  await tick(); f.timers.shift().fn(); assert.equal(await req,null);
  assert.equal(f.timers.length,0);
  assert.deepEqual(f.calls,['interpretations/other.json',path,path]);
});
