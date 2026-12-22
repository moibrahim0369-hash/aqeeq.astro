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
