import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const read=p=>fs.readFileSync(new URL('../'+p,import.meta.url),'utf8');
function makeWorker(full=false){
 let answer;
 const c=vm.createContext({console,Intl,Date,location:{search:''}});
 c.self=c;c.window=c;c.postMessage=x=>answer=x;
 c.importScripts=(...urls)=>{for(const u of urls){const p=u.split('?')[0].replace(/^\//,'');vm.runInContext(read(p),c,{filename:p});}};
 let s=read('assets/js/live-sky-compute-worker.js');
 if(full)s=s.replace('function nativeSkySearch() { return true; }','function nativeSkySearch() { return false; }').replace('nativeSkySearch() ? function(id){return /^tr-ecl-/.test(id);} : undefined','function(id){return /^tr-ecl-/.test(id);}');
 vm.runInContext(s,c);
 return (type,stamp,item)=>{
   c.onmessage({data:{id:1,type,stamp,item}});
   assert.equal(answer.error,undefined);
   return JSON.parse(JSON.stringify(answer.result));
 };
}
test('worker uses identical source engine and produces the same dates, positions and readings',()=>{
 const engine=read('assets/js/astro-engine.js');
 const deployed=read('assets/dist/aq-bundle-js2-bdeaca2ae4.js');
 const extract=s=>s.slice(s.indexOf('const Astro = (() => {'),s.indexOf("if (typeof window !== 'undefined') window.Astro = Astro;")).replace("if (typeof module !== 'undefined') module.exports = Astro;","").trim();
 assert.equal(extract(engine),extract(deployed));
 const worker=makeWorker(),reference=makeWorker(true);
 for(const date of ['1999-09-25T05:16:00Z','2026-12-22T11:00:00Z','2027-01-01T04:30:00Z','2024-04-08T18:17:00Z']){
   const stamp=Date.parse(date);
   const actual=worker('list',stamp),expected=reference('list',stamp);
   assert.deepEqual(actual,expected,date);
   for(const item of [actual.find(x=>x.id==='w-moon'),actual.find(x=>x.id==='w-jupiter'),actual.find(x=>x.kind==='aspect')].filter(Boolean))
     assert.deepEqual(worker('meters',stamp,item),reference('meters',stamp,item),date+' '+item.id);
 }
});
