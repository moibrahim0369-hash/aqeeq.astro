const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const P=require('../pinnacles_challenges.js'),L=require('../assets/js/aqeeq-lifepath-core.js');
const roots={11:2,22:4,33:6};
const stage=(ps,a)=>ps.findIndex(x=>a>=x.period.startAge&&(x.period.endAge===null||a<=x.period.endAge));
test('all 12 life paths: switch on the completed birthday; no gaps/overlap',()=>{
 for(const value of [1,2,3,4,5,6,7,8,9,11,22,33]){
  const cutoff=36-(roots[value]||value),r=P.calculatePinnaclesChallenges(24,8,2001,value);
  assert.equal(r.lifePath.firstPinnacleEndAge,cutoff);
  for(const rows of [r.pinnacles,r.challenges]){
   assert.deepEqual(rows.map(x=>[x.period.startAge,x.period.endAge,x.period.endAgeExclusive]),[[0,cutoff-1,cutoff],[cutoff,cutoff+8,cutoff+9],[cutoff+9,cutoff+17,cutoff+18],[cutoff+18,null,null]]);
   for(let age=0;age<=120;age++){let expected=age<cutoff?0:age<cutoff+9?1:age<cutoff+18?2:3;assert.equal(stage(rows,age),expected);assert.equal(rows.filter(x=>age>=x.period.startAge&&(x.period.endAge===null||age<=x.period.endAge)).length,1);}
  }
 }
 const r=P.calculatePinnaclesChallenges(24,8,2001,L.lifePath(24,8,2001));
 assert.equal(r.lifePath.value,8);
 assert.deepEqual(r.pinnacles.map(x=>x.value),[5,9,5,11]);
 assert.deepEqual(r.challenges.map(x=>x.value),[2,3,1,5]);
 assert.deepEqual([27,28,36,37,45,46].map(a=>stage(r.pinnacles,a)),[0,1,1,2,2,3]);
});
test('native shared bundle contains exact authoritative source; Home minified and source agree',()=>{
 const source=fs.readFileSync(require.resolve('../pinnacles_challenges.js'),'utf8').trim();
 const bundle=fs.readFileSync('assets/js/aq-bundle-6-ff60eb33a9.js','utf8');
 assert.ok(bundle.includes(source));
 const mini=fs.readFileSync('assets/js/aq-home-name-meta.min.js','utf8');
 const ctx=vm.createContext({document:{readyState:"loading",addEventListener(){}}});ctx.window=ctx;ctx.globalThis=ctx;vm.runInContext(mini,ctx);
 for(const n of [1,2,3,4,5,6,7,8,9,11,22,33]){
   const actual=JSON.parse(JSON.stringify(ctx.AqeqPinnaclesChallenges.calculatePinnaclesChallenges(24,8,2001,n)));
   assert.deepEqual(actual,P.calculatePinnaclesChallenges(24,8,2001,n));
 }
});
