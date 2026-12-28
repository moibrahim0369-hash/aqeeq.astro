'use strict';
const {readFileSync}=require('node:fs');
const {test}=require('node:test');
const assert=require('node:assert/strict');
const vm=require('node:vm');
const html=readFileSync('destiny-matrix/index.html','utf8');
const markup=[...html.matchAll(/<template data-aq-stage-guide="([^"]+)">([\s\S]*?)<\/template>/g)];
const expected=['lifepath','lifepath-compat','matrix-compat','matrix-child'];
const script=html.match(/<script id="aq-matrix-guide-stage">([\s\S]*?)<\/script>/)?.[1];
assert.ok(script,'missing local staging bootstrap');
function simulate(hash='#matrix',search=''){
 const location={hash,search};const listeners={};let restores=0,selectorCalls=0;
 const window={AqNativeRoute:{hash:'#matrix'},addEventListener(type,fn,capture){assert.equal(capture,true);listeners[type]=fn},removeEventListener(type,fn,capture){assert.equal(capture,true);assert.equal(listeners[type],fn);delete listeners[type]}};
 const templates=expected.map(id=>({content:{id},replaceWith(content){assert.equal(content,this.content);restores++}}));
 const document={querySelectorAll(selector){assert.equal(selector,'template[data-aq-stage-guide]');selectorCalls++;return templates}};
 vm.runInNewContext(script,{window,document,location,URLSearchParams});
 return {location,listeners,restores:()=>restores,selectorCalls:()=>selectorCalls,fire(type){listeners[type]?.()}};
}
test('only four exact static sibling guide blocks are staged; no controls or scripts and active guide remains',()=>{
 assert.deepEqual(markup.map(m=>m[1]).sort(),expected.sort());
 for(const [,id,content] of markup){assert.ok(content.length>1000,id);assert.ok(!/<(?:template|script|input|form|button)\b|\son[a-z]+\s*=/i.test(content),id)}
 assert.ok(!markup.some(m=>m[2].includes('id="matrix-guide-title"')));
 assert.ok(html.includes('id="matrix-guide-title"')&&html.includes('id="mform"')&&html.includes('id="acct-form"'));
 for(const path of ['destiny-matrix-child','destiny-matrix-compatibility','life-path','life-path-compatibility'])assert.ok(!readFileSync(path+'/index.html','utf8').includes('data-aq-stage-guide'),path);
});
test('initial Matrix retains inert guides; first non-Matrix hash or popstate restores original nodes once before normal listeners',()=>{
 let c=simulate();assert.equal(c.restores(),0);assert.equal(c.selectorCalls(),0);c.location.hash='#matrix?foo';c.fire('hashchange');assert.equal(c.restores(),0);c.location.hash='#matrix-child';c.fire('hashchange');assert.equal(c.restores(),4);assert.deepEqual(Object.keys(c.listeners),[]);c.fire('popstate');assert.equal(c.restores(),4);
 c=simulate('');assert.equal(c.restores(),0);c.location.hash='';c.fire('popstate');assert.equal(c.restores(),4);
});
test('direct legacy hash or special query restores immediately; never replaces history or requests content',()=>{
 for(const [hash,query] of [['#matrix-child',''],['#lifepath-compat',''],['#matrix','?legacy=1'],['#matrix','?print=1']]){const c=simulate(hash,query);assert.equal(c.restores(),4);assert.deepEqual(Object.keys(c.listeners),[]);assert.equal(c.location.hash,hash);assert.equal(c.location.search,query)}
});
