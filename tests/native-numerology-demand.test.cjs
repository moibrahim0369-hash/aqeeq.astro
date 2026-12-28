'use strict';
const {readFileSync}=require('node:fs');
const vm=require('node:vm');
const assert=require('node:assert/strict');
const {test}=require('node:test');
const source=readFileSync('assets/js/native-numerology-featured-demand.js','utf8');
function setup(pathname,hash){
  const handlers={};let requests=0;
  const location={pathname,hash};
  const document={addEventListener(type,fn){handlers['d'+type]=fn},removeEventListener(type){delete handlers['d'+type]}};
  const window={AqNativeRoute:{hash},AQ_FC(v){requests++;return Promise.resolve(v)},addEventListener(type,fn){handlers[type]=fn},removeEventListener(type){delete handlers[type]}};
  vm.runInNewContext(source,{window,document,location});
  return {call(v){return window.AQ_FC(v)},count(){return requests},click(match){handlers.dclick?.({target:{closest(){return match?{}:null}}})},navigate(next){location.hash=next;handlers.hashchange?.()}};
}
test('all numeric routes defer the article corpus until explicit demand, preserving original results',async()=>{
 for(const [route,hash] of [['destiny-matrix','matrix'],['destiny-matrix-child','matrix-child'],['destiny-matrix-compatibility','matrix-compat'],['life-path','lifepath'],['life-path-compatibility','lifepath-compat']]){
  const s=setup('/'+route+'/','#'+hash),p=s.call('reading');
  s.click(false);s.navigate('#matrix-compat');await Promise.resolve();assert.equal(s.count(),0);
  s.click(true);assert.equal(await p,'reading');assert.equal(s.count(),1);
  assert.equal(await s.call('bell'),'bell');assert.equal(s.count(),2);
 }
});
test('navigation to a non-number screen resumes original loads; other pages unchanged',async()=>{
 const s=setup('/life-path/','#lifepath'),p=s.call('a');assert.equal(s.count(),0);s.navigate('#featured-content');assert.equal(await p,'a');
 for(const [route,hash]of [['/','#home'],['/natal-chart/','#chart'],['/life-path/','#home']]){const other=setup(route,hash);assert.equal(await other.call('immediate'),'immediate');assert.equal(other.count(),1);}
});
