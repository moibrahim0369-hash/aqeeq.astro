import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const d=JSON.parse(fs.readFileSync('assets/data/gk-editorial-expanded.v1.json','utf8'));
const ctx=vm.createContext({});ctx.window=ctx;
for(const file of [...Array.from({length:4},(_,i)=>'gk-data-'+(i+1)+'.js'),...Array.from({length:4},(_,i)=>'gk-deep-'+(i+1)+'.js'),'gk-meta.js'])vm.runInContext(fs.readFileSync('assets/js/'+file,'utf8'),ctx);
const {AQ_GK:K,AQ_GKX:X,AQ_GK_META:M}=ctx;
const ids=Object.keys(M.spheres);
assert.equal(Object.keys(d.keys).length,64);
assert.equal(Object.keys(d.spheres).length,11);
assert.equal(Object.keys(d.lines).length,6);
const seen=new Set(), words=[];
for(const [n,ps] of Object.entries(d.keys)){
 assert.ok(Array.isArray(ps)&&ps.length>=4,`key ${n}`);
 assert.ok(K[n].s[0]&&K[n].g[0]&&K[n].i[0]&&X[n].sc);
 for(const p of ps){assert.ok(p.trim().length>100);assert.ok(!seen.has(p),'duplicate key paragraph');seen.add(p);}
 for(const id of ids){
  assert.equal(d.positionLines[id].length,6);
  assert.ok(d.spheres[id].length>=4);
  assert.ok(ids.includes(d.connections[id].to));
  for(let l=1;l<=6;l++){
   const composed=[K[n].s[1],K[n].g[1],K[n].i[1],X[n].sc,X[n].use,X[n].av,M.spheres[id].t,M.lines[l].t,...ps,...d.spheres[id],...d.lines[l],d.positionLines[id][l-1],d.connections[id].text];
   assert.ok(composed.every(p=>typeof p==='string'&&p.trim()),'missing paragraph');
   const count=composed.join(' ').trim().split(/\s+/).length;
   assert.ok(count>=800&&count<=1200,`${n}.${l} ${id}: ${count}`);
   words.push(count);
  }
 }
}
assert.equal(words.length,4224);
console.log('Gene Keys coverage: 64 original meanings × 11 spheres × 6 lines, '+words.length+' compositions; '+Math.min(...words)+'–'+Math.max(...words)+' words each, mean '+Math.round(words.reduce((a,b)=>a+b,0)/words.length));
const h=fs.readFileSync('gene-keys/index.html','utf8');
assert.equal((h.match(/gk-editorial-expanded\.js/g)||[]).length,1);
assert.ok(!fs.readFileSync('index.html','utf8').includes('gk-editorial-expanded.js'),'route-specific hook leaked');
