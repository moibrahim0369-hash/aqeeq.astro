import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {webcrypto,createHash} from 'node:crypto';
const source=fs.readFileSync(new URL('../sw.js',import.meta.url),'utf8');
function fixture(){const events={},store=new Map();let calls=0,next='new code',fail=false;
 const cache={match:async r=>store.get(r.url)?.clone(),put:async(r,x)=>{store.set(r.url,x.clone())},keys:async()=>[],delete:async()=>true};
 const self={location:{origin:'https://aqeeqastro.com'},crypto:webcrypto,addEventListener:(k,fn)=>events[k]=fn};
 const c=vm.createContext({self,URL,Response,caches:{open:async()=>cache},fetch:async()=>{calls++;if(fail)throw Error('offline');return new Response(next)},console});vm.runInContext(source,c);
 async function request(url,destination='script'){let response,background;events.fetch({request:{url,method:'GET',mode:'cors',destination},respondWith(p){response=p},waitUntil(p){background=p}});assert.ok(response);const out=await response;await background;return out.text();}
 return {store,request,calls:()=>calls,fail:()=>fail=true,next:s=>next=s};}
test('mutable scripts validate before use; cache is fallback only on failed network',async()=>{const f=fixture(),u='https://aqeeqastro.com/assets/js/web-navigation.js?v=old';f.store.set(u,new Response('old code'));assert.equal(await f.request(u),'new code');assert.equal(f.calls(),1);f.fail();assert.equal(await f.request(u),'new code');});
test('exact content-fingerprinted assets are cached and repeated visits do not block on network',async()=>{const f=fixture(),body='new code',v=createHash('sha256').update(body).digest('hex').slice(0,16),u='https://aqeeqastro.com/assets/js/aq-home-core.min.js?v=sha256-'+v;assert.equal(await f.request(u),body);assert.equal(await f.request(u),body);assert.equal(f.calls(),1);});
test('do not cache a mismatching body under a content fingerprint',async()=>{const f=fixture(),u='https://aqeeqastro.com/assets/css/home.css?v=sha256-0000000000000000';assert.equal(await f.request(u,'style'),'new code');assert.equal(f.store.has(u),false);});

test('known previous public header asset URLs are network-validated, never stale immutable cache hits',async()=>{
 for(const [path,v,kind] of [['assets/css/public-forecast-header.css','a6019c875442cadb','style'],['assets/js/public-forecast-header.js','f39e821a2b385797','script']]){
  const f=fixture(),u='https://aqeeqastro.com/'+path+'?v=sha256-'+v;f.store.set(u,new Response('old code'));
  assert.equal(await f.request(u,kind),'new code');assert.equal(f.calls(),1);f.fail();assert.equal(await f.request(u,kind),'new code');
 }
});
