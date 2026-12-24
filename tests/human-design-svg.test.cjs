/* Run: node tests/human-design-svg.test.cjs */
'use strict';
const assert=require('node:assert/strict');
const H=require('../assets/js/human-design-engine.js');
const V=require('../assets/js/human-design-svg.js');
const chart=H.compute(Date.parse('1991-05-14T13:40:00Z'));
const paths=V.routes(chart);
const length=p=>p.slice(1).reduce((a,x,i)=>a+Math.hypot(x[0]-p[i][0],x[1]-p[i][1]),0);
const attrs=(s,n)=>[...s.matchAll(new RegExp('data-hd-'+n+'="([^"]+)"','g'))].map(x=>x[1]);
assert.equal(Object.keys(V.gatePoints).length,64);
assert.equal(new Set(Object.values(V.gatePoints).map(p=>p.join(','))).size,64);
assert.deepEqual(Object.keys(V.centerShapes).sort(),H.CENTERS.slice().sort());
assert.equal(paths.length,36);
for(const p of paths){
  assert.deepEqual(p.points[0],V.gatePoints[p.gates[0]]);
  assert.deepEqual(p.points[p.points.length-1],V.gatePoints[p.gates[1]]);
  assert.deepEqual(p.first[0],p.points[0]);
  assert.deepEqual(p.second[p.second.length-1],p.points[p.points.length-1]);
  assert.deepEqual(p.first[p.first.length-1],p.second[0]);
  assert.ok(Math.abs(length(p.first)-length(p.second))<1e-7,p.id);
  assert.equal(p.defined,p.sources.every(x=>x!=='none'));
}
const wide=V.render(chart,{demo:true,idPrefix:'wide-fixture'});
const small=V.render(chart,{graphOnly:true,idPrefix:'mobile-fixture'});
for(const s of [wide,small]){
  assert.deepEqual(attrs(s,'gate').map(Number).sort((a,b)=>a-b),Array.from({length:64},(_,i)=>i+1));
  assert.deepEqual(attrs(s,'center').sort(),H.CENTERS.slice().sort());
  assert.deepEqual(attrs(s,'channel').sort(),H.CHANNELS.map(c=>c.id).sort());
  let expected=chart.channels.reduce((n,c)=>n+c.sources.filter(x=>x!=='none').length,0);
  assert.equal(attrs(s,'channel-half').length,expected);
  assert.ok(!/="(?:NaN|undefined|Infinity)"/.test(s));
  assert.equal(attrs(s,'variable').length,4);
  assert.equal((s.match(/stroke="transparent"/g)||[]).length,36);
  for(const k of ['determination','environment','motivation','perspective'])assert.ok(s.includes('data-hd-variable="'+k+'" data-direction="'+chart.variables[k].orientation+'"'));
  for(const g of chart.gates)assert.ok(s.includes('data-hd-gate="'+g.gate+'" data-source="'+g.source+'"'));
  for(const c of chart.centers)assert.ok(s.includes('data-hd-center="'+c.id+'" data-defined="'+String(c.defined)+'"'));
  for(const c of chart.channels)assert.ok(s.includes('data-hd-channel="'+c.id+'" data-defined="'+String(c.defined)+'"'));
}
assert.equal(attrs(wide,'activation').length,26);
assert.deepEqual(new Set(attrs(wide,'activations')),new Set(['personality','design']));
for(const side of ['personality','design'])for(const x of chart[side]){
  assert.ok(wide.includes('data-hd-activation="'+side+':'+x.body+'" data-value="'+x.gate+'.'+x.line+'"'));
}
assert.equal(attrs(small,'activation').length,0);
assert.ok(wide.includes('url(#wide-fixture-both)'));
assert.ok(small.includes('url(#mobile-fixture-both)'));
assert.ok(wide.includes('الاستراتيجية: انتظر ثم استجب'));
assert.ok(wide.includes('5/1'));
console.log('PASS layout: 64 distinct labelled points, 9 centers, 36 routes, exact half lengths, 26 calculated activations, responsive graph-only crop, actual source colors');
