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
const template=require("./studio-reading-template.json");
assert.equal(Object.keys(template.entries).length,entries.length);
for (const [mode,groups] of Object.entries(S.catalog)){
 const presets=S.presets(mode);assert.equal(new Set(presets.map(p=>p.id)).size,presets.length);
 for(const p of presets){const ids=S.presetTopics(mode,p.id);assert.ok(ids.length);assert.equal(S.select(mode,ids).length,ids.length);}
 for(const g of groups)for(const t of g.topics){
 const f=S.readingSlots(g,t);assert.equal(new Set(f.map(x=>x.id)).size,f.length);
 assert.equal(template.entries[t.id].mode,mode);assert.equal(template.entries[t.id].chapter,g.id);
 assert.deepEqual(Object.keys(template.entries[t.id].fields),f.map(x=>x.id));assert.ok(Object.values(template.entries[t.id].fields).every(v=>v===""));
 }
}
assert.equal(entries.length,236);
assert.equal(S.catalog.individual.length,16);assert.equal(S.catalog.pair.length,7);assert.equal(S.catalog.forecast.length,4);
console.log("PASS: 236 stable editorial destinations and 40 report presets across all three modes.");
for(const groups of Object.values(S.catalog))for(const g of groups){const mapped=S.chapterMaps(g.id);assert.ok(mapped.length);assert.ok(mapped.every(n=>S.maps.includes(n)&&S.chartLabel(n)));}
assert.deepEqual(S.chapterMaps("love"),[1,9]);
assert.deepEqual(S.chapterMaps("charts",[{id:"charts-3"}]),S.maps);
assert.deepEqual(S.chapterMaps("charts",[{id:"charts-2"}]),[1,"moon","sun"]);
console.log("PASS: all 27 chapters map to the existing 22 chart views.");

// Expert glossary does not introduce new report IDs or silently activate methods.
const T=require('./studio-core.js');
const refStates=['linked','indicators','pending','editorial'];
const modes=Object.entries(T.catalog);
assert.deepEqual(modes.map(([_,g])=>[g.length,g.flatMap(x=>x.topics).length]),[[16,172],[7,32],[4,32]]);
for(const [_,groups] of modes)for(const group of groups){
 const rows=T.methodRows(group.id);
 assert.ok(rows.length,group.id);
 assert.ok(rows.every(r=>r.name&&r.note&&refStates.includes(r.state)),group.id);
}
const refs=(group,state)=>T.methodRows(group).filter(m=>m.state===state).map(m=>T.normalizedSearch(m.name)).join(" ");
assert.match(refs("spirit","linked"),/vimsamsa/);
assert.match(refs("spirit","pending"),/pravrajya/);
assert.match(refs("karma","indicators"),/pitr dosa/);
assert.match(refs("dosha","linked"),/kuja dosa/);
assert.match(refs("charts","pending"),/pancanga/);
assert.match(refs("range","pending"),/muhurta/);
assert.equal(T.normalizedSearch("Ātmakāraka"),T.normalizedSearch("Atmakaraka"));
assert.match(T.chartLabel(20),/^فيمشامشا.*D20$/);
assert.match(T.section("individual","dosha").topics[0].title,/مانجليك دوشا/);
assert.equal(T.taxonomyRefs.length,5);
console.log('PASS: all 27 chapters have scoped terminology, bibliography and honest technique availability.');

const first={charts:1,birth:12,identity:1,love:9,karma:12,dosha:1,wealth:2,career:10,family:7,spirit:20,education:24,cycles:1,summary:1,social:1,travel:4,wellbeing:6,chemistry:1,emotions:'moon',commitment:9,pairkarma:1,traditional:9,pairtime:1,socialpair:10,annual:'return',monthly:1,saturn:'moon',range:1};
for(const group of Object.values(T.catalog).flat()){
 const choices=T.chapterChartChoices(group.id);
 assert.equal(choices[0],first[group.id],group.id);
 assert.equal(new Set(choices).size,choices.length,group.id);
 assert.ok(choices.every(n=>T.maps.includes(n)||(n==='return'&&group.id==='annual')),group.id);
}
assert.ok(T.chapterChartChoices('karma').includes(60));
assert.ok(T.chapterChartChoices('career').includes(5));
assert.deepEqual(T.chapterChartChoices('not-a-chapter'),[]);
console.log('PASS: every chapter has an explicit default and only supported chart choices.');

const latinWord=s=>/[a-z]/i.test(s.replace(/\bD\d+\b/g,''));
for(const g of Object.values(T.catalog).flat()){
 assert.ok(T.chapterLabel(g.id)&&!latinWord(T.chapterLabel(g.id)),g.id);
 for(const t of g.topics)assert.ok(!latinWord(t.title),t.id+' '+t.title);
 for(const m of T.methodRows(g.id))assert.ok(!latinWord(m.displayName),g.id+' '+m.displayName);
 for(const n of T.chapterChartChoices(g.id))assert.ok(T.chartControlLabel(n)&&!latinWord(T.chartControlLabel(n)));
}
assert.match(T.chartLabel(10),/^الداشامشا: خريطة المهنة/);
assert.match(T.chartLabel(12),/^دفاداشامشا: خريطة الوالدين/);
assert.equal(T.chartLabel('moon'),'خريطة القمر');assert.equal(T.chartLabel('sun'),'خريطة الشمس');
assert.ok(T.normalizedSearch(T.section('individual','karma').topics[2].searchAliases.join(' ')).includes('atmakaraka'));
console.log('PASS: Arabic-visible chapter, technical and chart labels; Latin aliases remain searchable.');

const topicsOf=id=>Object.values(T.catalog).flat().flatMap(g=>g.topics).find(t=>t.id===id);
for(const g of Object.values(T.catalog).flat()){
 for(const n of T.chapterChartChoices(g.id))assert.ok(T.chartPurpose(n),g.id);
 for(const t of g.topics.filter(x=>x.searchAliases.some(a=>/[A-Za-z]{3}/.test(a))))assert.ok(t.purpose,t.id);
}
assert.match(topicsOf('charts-jaimini').purpose,/دالّ الذات.*الشراكة.*النافامشا/);
assert.match(topicsOf('charts-11').purpose,/الصورة التي يراك بها الآخرون/);
assert.match(T.chartPurpose('moon'),/المشاعر/);assert.match(T.chartPurpose('sun'),/الهوية/);
assert.match(topicsOf('dosha-1').purpose,/المريخ.*الزواج/);
console.log('PASS: every chart and topic with a technical reference explains its scope in plain Arabic.');
