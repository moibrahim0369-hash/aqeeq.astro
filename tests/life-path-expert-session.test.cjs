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
let requests=[],rows=source.records.map(r=>row(r)),dbDelay=0;
root.fetch=async (url,{signal})=>{requests.push(url);await delay(dbDelay);if(signal.aborted)throw Error('abort');return {ok:true,json:async()=>({records:rows})}};
function fixture(id='lpresult',p=source){const out=doc.createElement('section');out.id=id;doc.append(out);const list=doc.createElement('div'),panel=doc.createElement('section'),item=doc.createElement('article');item.className='aqm-acc-item';item.dataset.aqLifeKey='d:0';list.append(item);out.append(list,panel);let active=true,cur=p;return{out,list,panel,item,setPlan:n=>cur=n,setActive:n=>active=n,opts:{out,list,ownerCheck:async()=>true,getPlan:()=>cur,stillCurrent:()=>active}}}
(async()=>{
 assert.ok(api.validatedPlan(source));
 assert.ok(api.validatedPlan({section:'core',title:'X',records:[ref('compat/love/pairs/1_6','1 · 6')]}));
 assert.equal(api.validatedPlan({...source,records:[ref('public/unrelated','1')]}),null);
 assert.equal(api.validPayload(row(source.records[0],{locale:'ar'}),source.records[0].key,ver),null);
 assert.equal(api.validPayload(row(source.records[0],{readingKey:'individual/core/1'}),source.records[0].key,ver),null);
 assert.equal(api.validPayload(row(source.records[0],{status:'draft'}),source.records[0].key,ver),null);

 const f=fixture();const stop=await api.mount(f.panel,f.opts);
 assert.equal(f.panel.querySelectorAll('.aqlx-card').length,1);assert.equal(requests.length,0);
 const card=f.panel.querySelector('.aqlx-card');card.querySelector('.aqlx-summary').fire('click');await delay(35);
 assert.equal(requests[0],'/assets/data/life-path-eg/v1/individual/core.json');
 assert.match(f.panel.textContent,/نص تجريبي خاص 11/);assert.match(f.panel.textContent,/نص تجريبي خاص 1/);
 card.querySelector('.aqlx-summary').fire('click');assert.doesNotMatch(f.panel.textContent,/نص تجريبي خاص/);
 rows=[row(source.records[0],{status:'draft'}),row(source.records[1])];card.querySelector('.aqlx-summary').fire('click');await delay(30);
 assert.doesNotMatch(f.panel.textContent,/نص تجريبي خاص/);assert.match(f.panel.textContent,/غير مكتملة/);
 card.querySelector('.aqlx-summary').fire('click');
 rows=source.records.map(r=>row(r));dbDelay=50;card.querySelector('.aqlx-summary').fire('click');await delay(10);f.setPlan(plan('core',[ref('individual/core/7','7')]));await delay(90);
 assert.doesNotMatch(f.panel.textContent,/نص تجريبي خاص/);stop();
 dbDelay=0;const comp=plan('attraction',[ref('compat/love/pairs/1_6','1 · 6')]);const g=fixture('syn-result',comp);rows=comp.records.map(r=>row(r));await api.mount(g.panel,g.opts);
 g.panel.querySelector('.aqlx-summary').fire('click');await delay(25);assert.match(g.panel.textContent,/نص تجريبي خاص 1 · 6/);
 assert.equal(requests.at(-1),'/assets/data/life-path-eg/v1/compat/love/pairs.json');console.log('PASS: guest static reading, exact approved key, lazy loading, recalc race, compatibility');
})().catch(e=>{console.error(e);process.exitCode=1});
