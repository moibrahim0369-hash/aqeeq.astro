import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const script=fs.readFileSync(new URL('../assets/js/home-light-fetch.js',import.meta.url),'utf8');

test('cold home holds hidden interpretation and article fetches until their own interaction',async()=>{
  const called=[], listeners={}; const location={pathname:'/',hash:'',origin:'https://aqeeqastro.com',href:'https://aqeeqastro.com/',search:''};
  const window={fetch:(url)=>{called.push(url);return Promise.resolve({url});},addEventListener:(name,fn)=>{listeners[name]=fn;}};
  vm.runInNewContext(script,{window,location,URL,Promise,setTimeout});
  const catalog=window.fetch('assets/data/featured-content.json?v=9');
  const sky=window.fetch('/assets/data/sky-readings/PH.json');
  const vedic=window.fetch('assets/data/vedic/chart-readings.json?v=1');
  await window.fetch('/version.json');
  assert.deepEqual(called,['/version.json']);
  // A menu/header click should not activate expensive libraries.
  listeners.click({target:{closest:()=>null}});
  assert.equal(called.length,1);
  // Search releases catalog only; detailed reading releases sky only.
  const mk=(wanted)=>({target:{closest:(sel)=>sel.includes(wanted)?{}:null}});
  listeners.click(mk('.aq-strip-search'));
  assert.equal((await catalog).url,'assets/data/featured-content.json?v=9');
  assert.equal(called.length,2);
  listeners.click(mk('.dfx-daily'));
  await window.AqHomeDemand.release('sky');
  assert.equal((await sky).url,'/assets/data/sky-readings/PH.json');
  assert.equal(called.length,3);
  location.hash='#chart';listeners.hashchange();
  assert.equal((await vedic).url,'assets/data/vedic/chart-readings.json?v=1');
  assert.equal(called.length,4);
});

test('Home excludes legacy-only styles but native generation restores their original tags', async () => {
  const {execFileSync}=await import('node:child_process');
  const out=execFileSync('python',['-c',`import sys; sys.path.insert(0,'scripts');from home_runtime_shell import restore_native_shell;print(restore_native_shell(open('index.html').read()))`],{maxBuffer:10*1024*1024}).toString();
  assert.doesNotMatch(out,/aq-home-tool-css-|aq-home-base-demand-|aq-home-base-fallback-|aq-home-base-[12]\.css/);
  for(const name of ['aq-bundle-1-37dac89bcd.css','aq-bundle-2-eeba0065cc.css','aq-bundle-3-5e3b81ca14.css','aq-bundle-5-b28f25659e.css','aq-bundle-6-d95326a938.css','vedic-editorial-guides.css','matrix-route-polish.css','vedic-match.css'])assert.ok(out.includes(name),name);
});
