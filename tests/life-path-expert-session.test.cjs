'use strict';
const assert=require('node:assert/strict');
const {setTimeout:delay}=require('node:timers/promises');
class E {
 constructor(doc,tag){this.ownerDocument=doc;this.tagName=tag;this.children=[];this.dataset={};this.attrs={};this.listeners={};this.parent=null;this._text='';this.hidden=false;this.open=false;}
 get textContent(){return this._text+this.children.map(c=>c.textContent).join('')}
 set textContent(v){this._text=String(v);this.children=[]}
 get isConnected(){return this===this.ownerDocument||!!this.parent?.isConnected}
 append(...els){for(const e of els){e.parent=this;this.children.push(e)}}
 replaceChildren(...els){for(const e of this.children)e.parent=null;this.children=[];this._text='';this.append(...els)}
 setAttribute(k,v){this.attrs[k]=v}
 removeAttribute(k){delete this.attrs[k]}
 addEventListener(k,fn){(this.listeners[k]??=[]).push(fn)}
 removeEventListener(k,fn){this.listeners[k]=(this.listeners[k]||[]).filter(x=>x!==fn)}
 fire(k){for(const fn of this.listeners[k]||[])fn({target:this})}
 focus(){}
 closest(s){for(let e=this;e;e=e.parent)if(s==='#lpresult,#syn-result'&&['lpresult','syn-result'].includes(e.id))return e;return null}
 querySelector(s){return this.querySelectorAll(s)[0]||null}
 querySelectorAll(s){
  if(s===':scope > .aqm-acc-item[data-aq-life-key]')return this.children.filter(e=>e.className==='aqm-acc-item'&&e.dataset.aqLifeKey);
  const res=[];const walk=e=>{for(const child of e.children){if('.'+child.className===s||child.tagName===s)res.push(child);walk(child)}};walk(this);return res;
 }
}
class D extends E{constructor(){super(null,'document');this.ownerDocument=this}createElement(t){return new E(this,t)}createDocumentFragment(){return new E(this,'fragment')}}
const doc=new D(),root={AqSession:{user:null,isAdmin:false}};
global.window=root;
const api=require('../assets/js/life-path-expert-session.js');
const ver='life-path-editorial-v1';
function ref(key,value,label='عنوان'){return{key,value,label}}
function plan(section,records){return{version:ver,section,title:'قسم '+section,records}}
const source=plan('core',[ref('individual/core/11','11'),ref('individual/core/1','1','الرقم الآخر')]);
function row(ref,payloadChange={},fieldChange={}){return{reading_key:ref.key,source_version:ver,payload:{schemaVersion:1,readingKey:ref.key,sourceVersion:ver,locale:'ar-EG',status:'approved',title:'اختبار خاص '+ref.value,blocks:[{heading:'عنوان',paragraphs:['نص تجريبي خاص '+ref.value]}],questions:['سؤال؟'],...payloadChange},...fieldChange}}
let auth=false,requests=[],rows=source.records.map(r=>row(r)),dbDelay=0,rpcDelay=0;
root.aqeeqSupabase={
 rpc:async n=>{assert.equal(n,'is_matrix_expert_owner');if(rpcDelay)await delay(rpcDelay);return{data:auth,error:null}},
 from:name=>{assert.equal(name,'life_path_expert_dialect');let keys=[],v,signal;const q={select(s){assert.equal(s,'reading_key,source_version,payload');return this},eq(k,val){assert.equal(k,'source_version');v=val;return this},in(k,list){assert.equal(k,'reading_key');keys=list;return this},abortSignal(s){signal=s;return this},then(ok,bad){requests.push([...keys]);return delay(dbDelay).then(()=>signal?.aborted?{error:'abort'}:{error:null,data:rows.filter(r=>keys.includes(r.reading_key)&&v===r.source_version)}).then(ok,bad)}};return q}
};
function fixture(id='lpresult',p=source){const out=doc.createElement('section');out.id=id;doc.append(out);const list=doc.createElement('div'),panel=doc.createElement('section'),item=doc.createElement('article');item.className='aqm-acc-item';item.dataset.aqLifeKey='d:0';list.append(item);out.append(list,panel);let active=true,cur=p;return{out,list,panel,item,setPlan:n=>cur=n,setActive:n=>active=n,opts:{out,list,ownerCheck:async()=>true,getPlan:()=>cur,stillCurrent:()=>active}}}
(async()=>{
 assert.ok(api.validatedPlan(source));
 assert.ok(api.validatedPlan({section:'core',title:'X',records:[ref('compat/love/pairs/1_6','1 · 6')]}));
 assert.equal(api.validatedPlan({...source,records:[ref('public/unrelated','1')]}),null);
 assert.equal(api.validPayload(row(source.records[0],{locale:'ar'}),source.records[0].key,ver),null);
 assert.equal(api.validPayload(row(source.records[0],{readingKey:'individual/core/1'}),source.records[0].key,ver),null);
 assert.equal(api.validPayload(row(source.records[0],{status:'draft'}),source.records[0].key,ver),null);

 // A guest or an ordinary administrator, even with optimistic callback, gets no panel.
 const f=fixture();
 await api.mount(f.panel,f.opts);assert.equal(f.panel.textContent,'');assert.equal(requests.length,0);
 root.AqSession={user:{id:'owner'},isAdmin:true};await api.mount(f.panel,f.opts);assert.equal(f.panel.textContent,'');assert.equal(requests.length,0);
 // Correct owner, lazy reads; all records and exact ordering, no public fallback.
 auth=true;const stop=await api.mount(f.panel,f.opts);
 assert.equal(f.panel.querySelectorAll('.aqlx-card').length,1);assert.equal(requests.length,0);
 const card=f.panel.querySelector('.aqlx-card');card.querySelector('.aqlx-summary').fire('click');await delay(35);
 assert.deepEqual(requests[0],['individual/core/11','individual/core/1']);
 assert.match(f.panel.textContent,/نص تجريبي خاص 11/);assert.match(f.panel.textContent,/نص تجريبي خاص 1/);
 card.querySelector('.aqlx-summary').fire('click');assert.doesNotMatch(f.panel.textContent,/نص تجريبي خاص/);
 // Wrong and missing approved key are not replaced with another record.
 rows=[row(source.records[0],{status:'draft'}),row(source.records[1])];card.querySelector('.aqlx-summary').fire('click');await delay(30);
 assert.doesNotMatch(f.panel.textContent,/نص تجريبي خاص/);assert.match(f.panel.textContent,/غير مكتملة/);
 card.querySelector('.aqlx-summary').fire('click');
 // Old result changed during a pending read: no stale private content.
 rows=source.records.map(r=>row(r));dbDelay=50;card.querySelector('.aqlx-summary').fire('click');await delay(10);f.setPlan(plan('core',[ref('individual/core/7','7')]));await delay(90);
 assert.doesNotMatch(f.panel.textContent,/نص تجريبي خاص/);stop();assert.equal(f.panel.textContent,'');
 // Compatibility mode keys are validated and passed exactly, and session changes erase contents.
 dbDelay=0;const comp=plan('attraction',[ref('compat/love/pairs/1_6','1 · 6')]);
 const g=fixture('syn-result',comp);rows=comp.records.map(r=>row(r));await api.mount(g.panel,g.opts);
 const gc=g.panel.querySelector('.aqlx-card');gc.querySelector('.aqlx-summary').fire('click');await delay(25);
 assert.match(g.panel.textContent,/نص تجريبي خاص 1 · 6/);
 root.AqSession={user:{id:'another'},isAdmin:true};doc.fire('aq:session');assert.equal(g.panel.textContent,'');
 assert.equal(requests.at(-1)[0],'compat/love/pairs/1_6');
 // A previous pending mount may not erase a replacement mounted into the
 // same panel when the owner toggles twice rapidly.
 const race=fixture();root.AqSession={user:{id:'owner'},isAdmin:true};auth=true;rpcDelay=40;
 const pending=api.mount(race.panel,race.opts);await delay(5);rpcDelay=0;const replacement=await api.mount(race.panel,race.opts);
 assert.equal(race.panel.querySelectorAll('.aqlx-card').length,1);
 const stale=await pending;stale?.();assert.equal(race.panel.querySelectorAll('.aqlx-card').length,1);replacement();
  // No authorized user when RPC fails.
 root.AqSession={user:{id:'another'},isAdmin:true};auth=false;const x=fixture();await api.mount(x.panel,x.opts);assert.equal(x.panel.textContent,'');
 console.log('PASS: owner only, lazy section query, exact version/key/status, missing record fail closed, recalc race, compatibility, sign-out cleanup');
})().catch(e=>{console.error(e);process.exitCode=1});
