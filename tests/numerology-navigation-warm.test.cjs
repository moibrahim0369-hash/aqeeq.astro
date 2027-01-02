'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const source=fs.readFileSync('assets/js/aq-numerology-navigation-warm.js','utf8');
const routes=['/life-path/','/life-path-compatibility/','/vedic-numerology/','/name-identity/','/numerology-place/','/numerology-business/'];
function setup({pathname='/life-path/',connection={effectiveType:'4g',downlink:5},visible=true,readyState='complete',supported=true,hidden=false}={}){
  const links=[],handlers={},timers=[],attrs={};
  function anchor(h,options={}){return {href:h,closest(selector){return selector==='nav[data-aq-num-nav]'&&options.inNav!==false?nav:null},hasAttribute:k=>k==='download'&&options.download,getAttribute:k=>k==='aria-current'?options.current?'page':null:k==='target'?options.target:null};}
  const origin='https://example.test';
  const anchors=routes.map(p=>anchor(origin+p,{current:p===pathname}));
  const nav={getClientRects:()=>visible?[{}]:[],querySelectorAll:()=>anchors};
  const document={hidden,readyState,head:{appendChild(el){links.push(el)}},querySelectorAll:()=>[nav],createElement(){return {relList:{supports(){return supported}},setAttribute(k,v){this[k]=v},dataset:{}}},addEventListener(type,fn){handlers[type]=fn}};
  const window={addEventListener(type,fn){handlers[type]=fn}};
  const run=()=>{let i=0;while(timers.length){timers.shift()();if(++i>30)throw Error('timer loop')}};
  vm.runInNewContext(source,{document,window,location:{pathname,origin},navigator:{connection},URL,setTimeout:fn=>timers.push(fn),requestIdleCallback:fn=>timers.push(fn),Set,Array});
  return {links,handlers,timers,run,anchor,intent(h,o={},type='pointerover',pointerType='mouse'){handlers[type]?.({type,pointerType,target:{closest:()=>anchor(h,o)}})},net:connection};
}
test('all six public routes warm only visible canonical sibling HTML on fast network, at most one large page',()=>{
 for(const pathname of routes){
  const x=setup({pathname});assert.equal(x.links.length,0,'opening never blocked');x.run();
  const got=x.links.map(l=>new URL(l.href).pathname);
  assert.equal(got.length,new Set(got).size);assert(got.every(p=>routes.includes(p)&&p!==pathname));assert.equal(got.filter(p=>p.startsWith('/life-path')).length,1);
  assert(got.includes('/life-path/')=== (pathname!=='/life-path/'));
  assert(x.links.every(l=>l.rel==='prefetch'&&l['fetchpriority']==='low'&&l.dataset.aqNumWarm===''));
 }
});
test('intent warms one sibling once, never external, query, hash, active, download, new tab or non-nav',()=>{
 const x=setup({readyState:'loading'}),base='https://example.test';assert.equal(x.links.length,0);
 for(const [p,o] of [[base+'/life-path/',{}],[base+'/natal-chart/',{}],['https://other.test/vedic-numerology/',{}],[base+'/vedic-numerology/?name=PRIVATE',{}],[base+'/vedic-numerology/#result',{}],[base+'/vedic-numerology/',{inNav:false}],[base+'/vedic-numerology/',{download:true}],[base+'/vedic-numerology/',{target:'_blank'}],[base+'/vedic-numerology/',{current:true}]])x.intent(p,o);
 assert.equal(x.links.length,0);
 x.intent(base+'/vedic-numerology/',{},'pointerover','touch');assert.equal(x.links.length,0);
 x.intent(base+'/vedic-numerology/',{},'pointerdown','touch');x.intent(base+'/vedic-numerology/',{},'focusin');
 assert.equal(x.links.length,1);x.handlers.load();x.run();
 assert.equal(x.links.filter(l=>l.href===base+'/vedic-numerology/').length,1);
});
test('Save-Data, slow connections, hidden document, unsupported prefetch and other routes skip hints',()=>{
 for(const o of [{connection:{saveData:true,effectiveType:'4g',downlink:20}},{connection:{effectiveType:'3g',downlink:5}},{connection:{effectiveType:'4g',downlink:1}},{hidden:true},{supported:false},{pathname:'/natal-chart/'}]){
  const x=setup(o);x.intent('https://example.test/vedic-numerology/');x.run();assert.equal(x.links.length,0);
 }
 const hiddenNav=setup({visible:false});hiddenNav.run();assert.equal(hiddenNav.links.length,0);
 const unknown=setup({connection:{}});unknown.run();assert.equal(unknown.links.length,0);unknown.intent('https://example.test/vedic-numerology/');assert.equal(unknown.links.length,1);
 const changed=setup();changed.net.saveData=true;changed.run();assert.equal(changed.links.length,0);
});
