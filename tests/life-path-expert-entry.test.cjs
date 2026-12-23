/* Entry/SPA lifecycle fixture. Tests the actual entry script without Chromium. */
'use strict';
const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');
const {setTimeout:delay}=require('node:timers/promises');
class Events{constructor(){this.events=new Map()}addEventListener(k,fn){if(!this.events.has(k))this.events.set(k,[]);this.events.get(k).push(fn)}fire(k,event={}){for(const fn of this.events.get(k)||[])fn(event)}}
class El extends Events{
 constructor(doc,tag){super();this.ownerDocument=doc;this.tagName=tag;this.children=[];this.parent=null;this.id='';this.dataset={};this.attrs={};this.hidden=false;this._text='';const data=new Map();this.style={getPropertyValue:k=>data.get(k)?.[0]||'',getPropertyPriority:k=>data.get(k)?.[1]||'',setProperty:(k,v,p)=>data.set(k,[v,p]),removeProperty:k=>data.delete(k)}}
 get textContent(){return this._text+this.children.map(x=>x.textContent).join('')}
 set textContent(v){this._text=String(v);this.replaceChildren()}
 get isConnected(){return this.tagName==='document'||!!this.parent?.isConnected}
 append(...x){for(const e of x){e.parent=this;this.children.push(e)}}
 before(...x){let i=this.parent.children.indexOf(this);this.parent.children.splice(i,0,...x);for(const e of x)e.parent=this.parent}
 remove(){if(this.parent){this.parent.children.splice(this.parent.children.indexOf(this),1);this.parent=null}}
 replaceChildren(...x){for(const e of this.children)e.parent=null;this.children=[];this.append(...x)}
 setAttribute(k,v){this.attrs[k]=v}
 hasAttribute(k){return Object.hasOwn(this.attrs,k)}
 removeAttribute(k){delete this.attrs[k]}
 closest(s){for(let x=this;x;x=x.parent)if(s==='#lpresult,#syn-result'&&['lpresult','syn-result'].includes(x.id))return x;return null}
 querySelector(s){return this.querySelectorAll(s)[0]||null}
 querySelectorAll(s){
  const match=x=>s==='[data-aq-life-inline]'?'aqLifeInline'in x.dataset:
  s===':scope > .aqm-acc-item[data-aq-life-key]'?x.className==='aqm-acc-item'&&'aqLifeKey'in x.dataset:
  s==='[data-aq-life-expert-nav]'?'aqLifeExpertNav'in x.dataset:
  s==='[data-aq-life-expert-panel]'?'aqLifeExpertPanel'in x.dataset:false;
  if(s.startsWith(':scope >'))return this.children.filter(match);
  const res=[];const walk=x=>{for(const n of x.children){if(match(n))res.push(n);walk(n)}};walk(this);return res;
 }
}
class Doc extends El{
 constructor(){super(null,'document');this.ownerDocument=this;this.body=new El(this,'body');this.head=new El(this,'head');this.append(this.head,this.body)}
 createElement(tag){return new El(this,tag)}
 getElementById(id){let match=null;const walk=x=>{if(x.id===id){match=x;return}for(const n of x.children)if(!match)walk(n)};walk(this);return match}
}
const doc=new Doc(),root=new Events();root.document=doc;root.location={pathname:'/life-path/',hash:'#lifepath'};
root.setInterval=()=>1;root.AqSession={user:null,isAdmin:false};let owner=false,requests=0,wait=0;
root.aqeeqSupabase={rpc:async n=>{assert.equal(n,'is_matrix_expert_owner');requests++;if(wait)await delay(wait);return{data:owner,error:null}},from:()=>{throw Error('private query before opening')}};
root.AqLifeEditorialPlan={collect(out,item){return{version:'life-path-editorial-v1',section:'core',title:'عنوان',records:[{key:out.id==='lpresult'?'individual/core/11':'compat/love/pairs/1_6',label:'رقم',value:'11'}]}}};
function fixture(id){const out=doc.createElement('div');out.id=id;out.setAttribute('data-aq-num-ready','');const l=doc.createElement('div');l.dataset.aqLifeInline='';l.style.setProperty('display','grid','important');const i=doc.createElement('article');i.className='aqm-acc-item';i.dataset.aqLifeKey='d:0';l.append(i);out.append(l);doc.body.append(out);return{out,l}}
const lp=fixture('lpresult'),syn=fixture('syn-result');
const ctx={window:root,document:doc,queueMicrotask,MutationObserver:class{observe(){}},console};
vm.createContext(ctx);new vm.Script(fs.readFileSync(path.resolve(__dirname,'../assets/js/life-path-expert.js'),'utf8')).runInContext(ctx);
const nav=out=>out.querySelector('[data-aq-life-expert-nav]'),panel=out=>out.querySelector('[data-aq-life-expert-panel]');
(async()=>{
 await delay(15);assert.equal(nav(lp.out),null);assert.equal(requests,0);
 root.AqSession={user:{id:'admin'},isAdmin:true};doc.fire('aq:session');await delay(20);assert.equal(nav(lp.out),null);assert.equal(requests,1);
 owner=true;root.AqSession.user={id:'owner'};doc.fire('aq:session');await delay(20);assert.ok(nav(lp.out));assert.equal(nav(syn.out),null);
 // Simulate already loaded private DOM. Hash event removes it synchronously,
 // before the next owner RPC or any new result is mounted.
 panel(lp.out).append(Object.assign(doc.createElement('p'),{textContent:'private fixture'}));
 root.location.hash='#lifepath-compat';root.fire('hashchange');assert.equal(panel(lp.out),null);assert.equal(nav(lp.out),null);
 await delay(20);assert.ok(panel(syn.out));assert.equal(nav(lp.out),null);
 root.location.hash='#lifepath';root.fire('hashchange');assert.equal(panel(syn.out),null);
 await delay(20);assert.ok(panel(lp.out));assert.equal(nav(syn.out),null);
 // Same UID session refresh must erase immediately, then reauthorize.
 const oldPanel=panel(lp.out);doc.fire('aq:session');assert.equal(oldPanel.isConnected,false);await delay(20);assert.ok(panel(lp.out));
 // Pending async owner check for a prior native route cannot mount there.
 wait=45;root.location.hash='#lifepath-compat';root.fire('hashchange');await delay(5);
 root.location.hash='#lifepath';root.fire('hashchange');await delay(70);assert.ok(nav(lp.out));assert.equal(nav(syn.out),null);
 root.AqSession.user=null;root.AqSession.isAdmin=false;doc.fire('aq:session');
 assert.equal(nav(lp.out),null);assert.equal(nav(syn.out),null);
 console.log('PASS: guest/admin hidden, native hash switches both ways, old private panel erased synchronously, stale authorization checks canceled, same UID event clears, signout');
})().catch(e=>{console.error(e);process.exitCode=1});
