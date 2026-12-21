const assert=require("node:assert/strict");const S=require("./studio-core.js");
const entries=Object.values(S.catalog).flatMap(g=>g.flatMap(s=>s.topics));assert.equal(new Set(entries.map(t=>t.id)).size,entries.length);
for(const [mode,groups] of Object.entries(S.catalog)){for(const g of groups){assert.ok(S.reportNames[g.id]);assert.equal(S.select(mode,g.topics.map(t=>t.id)).length,g.topics.length);}}
let calls=0;const E={AqVedicChart:{build(c,n){calls++;return {lagna:0,items:[{key:"moon",house:1,sign:1,lon:31}],n}}},AqVedic:{dashas(){return [{lord:0,s:10,e:20}]},antars(){return [{lord:0,s:10,e:20}]},pratyantars(){return [{lord:0,s:10,e:20}]}}};
const ctx={ch:{sidereal:true,known:true,bodies:[{key:"moon",lon:31}]},natal:{utcMs:10}};const a=S.createAdapter(E,ctx);ctx.ch.bodies[0].lon=88;let r=a.chart(1);r.items[0].lon=99;assert.equal(a.chart(1).items[0].lon,31);assert.equal(calls,1);assert.equal(a.active(11).maha.lord,0);assert.throws(()=>a.active(20));assert.throws(()=>a.chart(60));assert.throws(()=>S.capture({ch:{sidereal:false},natal:{utcMs:10}}));const u=S.createAdapter(E,{ch:{sidereal:true,known:false,bodies:[]},natal:{utcMs:10}});assert.equal(u.chart(1).items[0].house,null);assert.throws(()=>u.chart(9));assert.throws(()=>u.dashas());assert.throws(()=>u.doshas());console.log("PASS: schema, independent report presets, context isolation, memoisation, time and precision gates, dasha selection.");
const fresh={utcMs:10,ch:{known:true,hs:"whole",bodies:[{key:"moon",lon:55}]}};
let verified=0;
const strict={...E,AqEam:{vedicSky(){},siderealLongitudeAt(){},siderealChart(n){verified++;assert.equal(n.ch.bodies[0].lon,55);return {...n.ch,sidereal:true,bodies:[{key:"moon",lon:31}]};}}};
assert.throws(()=>S.fromNatal(E,fresh));
assert.throws(()=>S.fromNatal(strict,{...fresh,ch:{...fresh.ch,hs:"placidus"}}));
assert.throws(()=>S.fromNatal(strict,{...fresh,ch:{...fresh.ch,sidereal:true}}));
assert.equal(S.fromNatal(strict,fresh).chart(1).items[0].lon,31);
assert.equal(verified,1);
assert.throws(()=>S.fromNatal({...strict,AqEam:{...strict.AqEam,siderealChart(){throw Error("strict failure")}}},fresh),/strict failure/);
console.log("PASS: explicit natal conversion contract and fail-closed provider boundary.");
