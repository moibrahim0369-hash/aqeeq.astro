import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const files = ['assets/js/home-daily-moonly.js', 'assets/js/aq-bundle-9-50c9c07729.js'];
for (const f of files) test(f + ': forecast mounts before the deferred library and survives failure', async () => {
  const script = fs.readFileSync(new URL('../' + f, import.meta.url),'utf8');
  assert.match(script,/done = false, DATA = \[\], cards = \[\]/);
  const lifecycle = script.slice(script.indexOf('  function loadEditorial(retry)'),script.indexOf('  /* v53: phone back'));
  let fetched = 0, pending, dayChanged, idle;
  const calls = [], timers = [], mounted = [];
  const slot = { after(el) { mounted.push(el); }, addEventListener() {} };
  const ctx = {
    DATA:[], done:false, section:()=>({...slot,id:'dfx'}), chipsRow() {},
    document:{getElementById:(id)=>id==='hsx-pair'?slot:null,createElement:()=>({...slot,setAttribute(){}})},
    window:{
      Astro:{},AqTransit:{bodies(){}},
      AqDay:{on(fn){dayChanged=fn;}},
      AQ_FC(){fetched++;return new Promise((ok,no)=>{pending={ok,no};});},
      requestIdleCallback(fn){idle=fn;}
    },
    refresh:(...a)=>calls.push(a), setTimeout(fn){timers.push(fn);}
  };
  vm.createContext(ctx);
  vm.runInContext(lifecycle, ctx);
  ctx.run(); ctx.run();
  assert.equal(fetched,1);
  assert.deepEqual(mounted.map(el=>el.id),['dfx','dfx-tr']);
  assert.deepEqual(calls,[[false,true]]);
  dayChanged();assert.deepEqual(calls.at(-1),[false,true]);
  pending.no(Error('offline')); await Promise.resolve(); await Promise.resolve();
  assert.equal(timers.length,1);timers.shift()();assert.equal(fetched,2);
  pending.ok({articles:[{}]}); await Promise.resolve();
  assert.equal(typeof idle,'function'); idle();
  assert.deepEqual(calls.at(-1),[true,false]);
  dayChanged();assert.deepEqual(calls.at(-1),[false,false]);
  assert.match(script,/var main = skipScan \? \[\] : build\(\);/);
});
