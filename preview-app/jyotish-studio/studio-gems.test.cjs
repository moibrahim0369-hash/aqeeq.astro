'use strict';
const assert=require('node:assert/strict'),G=require('./studio-gems.js');
const lord=['mars','venus','mercury','moon','sun','mercury','venus','mars','jupiter','saturn','saturn','jupiter'];
const strength={rows:G.planets.map((key,i)=>({key,ratio:[1.3,.72,1.25,.83,.55,1.1,null][i]}))};
const chart=lagna=>({map:{lagna},houseLord:h=>lord[(lagna+h-1)%12],planet:key=>({sign:G.planets.indexOf(key),house:G.planets.indexOf(key)})});
for(let lagna=0;lagna<12;lagna++){
 const res=G.compare(chart(lagna),strength);
 assert.equal(res.elements.reduce((n,x)=>n+x.count,0),7);
 assert.ok(res.known);
 assert.ok(res.strong.every(x=>x.ratio>=1&&!x.mixed));
 assert.ok(res.weak.every(x=>x.ratio<1&&!x.mixed));
 assert.ok(![...res.strong,...res.weak].some(x=>x.key==='saturn'));
 assert.ok([...res.strong,...res.weak].every(x=>x.houses.some(h=>[1,5,9].includes(h))&&!x.houses.some(h=>[2,6,7,8,12].includes(h))));
}
const cancer=G.compare(chart(3),strength);
assert.ok(cancer.strong.some(x=>x.key==='mars'&&x.yoga));
assert.ok(cancer.screen.find(x=>x.key==='jupiter').mixed);
const weak=G.compare(chart(3),{rows:[{key:'mars',ratio:.72}]});
assert.deepEqual(weak.weak.map(x=>x.key),['mars']);
assert.equal(weak.strong.length,0);
assert.equal(G.compare(chart(null),strength).strong.length,0);
assert.equal(G.compare(chart(3),null).weak.length,0);
assert.equal(G.compare({...chart(3),planet:()=>null},strength).lowest.length,0);
assert.equal(G.stones.mars[3],'نحاس');assert.equal(G.stones.moon[3],'ذهب');
console.log('PASS: conservative own-house filter in all 12 ascendants, active weak/strong split, withheld strength and element totals.');
