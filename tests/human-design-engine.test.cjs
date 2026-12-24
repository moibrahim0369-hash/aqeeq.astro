/* Traditional Human Design calculation verification. Run:
 *   node tests/human-design-engine.test.cjs
 * Fixtures are numerical facts from public example charts; no report prose/images.
 */
'use strict';
const assert = require('node:assert/strict');
const H = require('../assets/js/human-design-engine.js');
const glyph = x => x.gate + '.' + x.line;
const active = g => g.active;
const bodyOrder = ['Sun','Earth','Moon','NorthNode','SouthNode','Mercury','Venus','Mars','Jupiter','Saturn','Uranus','Neptune','Pluto'];
let checks=0;
function check(name,fn){fn();checks++;console.log('PASS '+name);}
function diff(a,b){return (a-b+540)%360-180;}
const mod = a => (a%360+360)%360;
const fixture = [
  {
    id:'Maia Mechanics (Jovian Archive) example',
    url:'https://www.atlashd.eu/wp-content/uploads/2019/02/przykladowy_chart_indywidualny.pdf#page=1',
    birth:'1983-05-07T16:00:00Z', design:'1983-02-07T21:08:43Z', toleranceMs:60000,
    personality:'2.4 1.4 63.4 12.4 11.4 23.6 12.6 23.5 9.3 50.4 9.3 10.1 50.2',
    designGates:'13.6 7.6 11.1 15.6 10.6 61.3 63.1 63.6 9.2 28.3 9.4 10.1 50.4',
    type:'reflector',authority:'lunar',profile:'4/6',definition:'none', channels:[],
    cross:{personality:[2,1],design:[13,7],angle:'right-angle'}
  },
  {
    id:'Born Blueprint fictional example (Jordan)',
    url:'https://bornblueprint.com/guides/how-to-read-a-human-design-chart',
    birth:'1991-05-14T13:40:00Z', design:'1991-02-14T11:30:00Z', toleranceMs:120000,
    personality:'23.5 43.5 8.5 54.6 53.6 3.2 52.3 62.3 31.5 41.6 38.5 54.2 1.6',
    designGates:'30.1 29.1 49.4 60.2 56.2 13.1 22.4 16.2 31.5 60.5 38.3 54.1 43.2',
    type:'generator',authority:'emotional',profile:'5/1',definition:'split',
    channels:['1-8','3-60','23-43','30-41'],
    cross:{personality:[23,43],design:[30,29],angle:'left-angle'}
  },
  {
    id:'NewSunWare public 1958 example',
    url:'https://loveyourhumandesign.com/app/uploads/2017/09/DoreenVirtue.pdf#page=1',
    birth:'1958-04-29T08:13:00Z', design:'1958-01-30T21:37:29Z', toleranceMs:60000,
    personality:'24.1 44.1 40.6 50.6 3.6 51.6 36.1 55.2 32.5 11.3 31.6 28.2 29.6',
    designGates:'19.4 33.4 35.2 28.4 27.4 54.6 41.6 11.5 50.6 26.6 33.3 28.3 59.2',
    type:'manifesting-generator',authority:'emotional',profile:'1/4',definition:'split',
    cross:{personality:[24,44],design:[19,33],angle:'right-angle'}
  },
  {
    id:'NewSunWare public 1982 example (astronomical activations only)',
    url:'https://loveyourhumandesign.com/app/uploads/2020/02/Human-Design-Report-For-Pete-Buttigieg.pdf#page=1',
    birth:'1982-01-20T02:00:00Z', design:'1981-10-25T04:41:49Z', toleranceMs:60000,
    personality:'60.4 56.4 34.4 62.2 61.2 13.5 60.6 48.5 44.1 32.2 34.4 11.4 50.1',
    designGates:'50.6 3.6 46.4 56.1 60.1 57.4 26.2 59.3 32.3 57.1 14.5 11.1 32.5',
    type:'generator',authority:'sacral',profile:'4/6',definition:'split',
    // Report uses legacy "Splenic Awareness Generated" label. Do not treat
    // that as a reference for decision authority; current Jovian hierarchy
    // places Sacral above Spleen when Solar Plexus is undefined.
    cross:{personality:[60,56],design:[50,3],angle:'right-angle'}
  },
  {
    id:'Zen Human Design Auracle public 1948 chart (specified 05:14 UT)',
    url:'https://www.humandesignsystem.com/archive/charts/HuRaUru.pdf#page=1',
    birth:'1948-04-09T05:14:00Z', design:'1948-01-12T13:28:25Z', toleranceMs:60000,
    personality:'51.5 57.5 51.1 2.1 1.1 25.3 20.6 7.6 10.1 7.3 12.1 48.3 33.6',
    designGates:'61.1 62.1 41.3 23.3 43.3 60.1 49.5 40.2 26.1 4.3 12.1 48.4 7.2',
    type:'manifestor',authority:'splenic',profile:'5/1',definition:'single',
    cross:{personality:[51,57],design:[61,62],angle:'left-angle'}
  },
  {
    id:'NewSunWare public 1993 example',
    url:'https://loveyourhumandesign.com/app/uploads/Reports/HDReportArianaGrande.pdf#page=1',
    birth:'1993-06-27T01:16:00Z', design:'1993-03-28T02:12:59Z', toleranceMs:60000,
    personality:'52.2 58.2 18.4 5.1 35.1 56.2 23.2 59.3 18.2 30.6 61.1 54.6 43.5',
    designGates:'17.4 18.4 20.1 5.4 35.4 63.1 21.6 53.2 48.1 30.2 61.2 61.1 14.1',
    type:'projector',authority:'splenic',profile:'2/4',definition:'split',
    cross:{personality:[52,58],design:[17,18],angle:'right-angle'}
  }
];
check('topology: 9 centers, 64 unique gates, 36 authentic pairs',()=>{
  assert.equal(H.CENTERS.length,9);
  assert.equal(H.WHEEL.length,64);
  assert.deepEqual([...H.WHEEL].sort((a,b)=>a-b),Array.from({length:64},(_,i)=>i+1));
  assert.deepEqual(Object.values(H.CENTER_GATES).flat().sort((a,b)=>a-b),
    Array.from({length:64},(_,i)=>i+1));
  assert.equal(H.CHANNELS.length,36);
  assert.equal(new Set(H.CHANNELS.map(c=>c.id)).size,36);
  for(const c of H.CHANNELS){
    assert.notEqual(c.centers[0],c.centers[1]);
    c.gates.forEach((g,i)=>assert.equal(H.CENTER_BY_GATE[g],c.centers[i]));
  }
});
check('384 line midpoints, exact lower boundaries and prior-line epsilon',()=>{
  for(let i=0;i<64;i++)for(let l=0;l<6;l++){
    let lon=302+i*5.625+l*0.9375;
    const g=H.WHEEL[i];
    for(const val of [lon,lon+0.46875,lon+360,lon-360]){
      const result=H.gateLine(val);
      assert.equal(result.gate,g);
      assert.equal(result.line,l+1);
      assert.ok(result.lon>=0&&result.lon<360);
    }
    let prior=H.gateLine(lon-1e-6);
    assert.equal(prior.gate,l===0?H.WHEEL[(i+63)%64]:g);
    assert.equal(prior.line,l===0?6:l);
  }
});
check('every single traditional channel activates only its two centers and its one full channel',()=>{
  for(const c of H.CHANNELS){
    let [a,b]=c.gates, r=H.buildGraph([a],[b]);
    assert.deepEqual(r.definedChannels,[c.id]);
    assert.deepEqual(new Set(r.definedCenters),new Set(c.centers));
    assert.equal(r.definition,'single');
    assert.equal(r.gates.filter(active).length,2);
    assert.equal(r.channels.filter(x=>x.defined).length,1);
    assert.deepEqual(r.channels.find(x=>x.id===c.id).sources,['personality','design']);
    const onlyHalf=H.buildGraph([a],[]);
    assert.equal(onlyHalf.definition,'none');
    assert.equal(onlyHalf.type,'reflector');
    assert.equal(onlyHalf.gates[a-1].active,true);
    assert.equal(onlyHalf.gates[a-1].defined,false);
    assert.equal(onlyHalf.centers.find(x=>x.id===H.CENTER_BY_GATE[a]).completelyOpen,false);
  }
});
check('five type labels, all eight authority keys, graph-connected not merely colored throat',()=>{
  const scenarios=[
    [[], 'reflector','lunar','none'],
    [[64,47], 'projector','mental','single'],
    [[1,8], 'projector','self-projected','single'],
    [[25,51], 'projector','ego-projected','single'],
    [[28,38], 'projector','splenic','single'],
    [[21,45], 'manifestor','ego-manifested','single'],
    [[25,51,1,8], 'manifestor','ego-manifested','single'],
    [[12,22], 'manifestor','emotional','single'],
    [[3,60], 'generator','sacral','single'],
    [[3,60,1,8], 'generator','sacral','split'],
    [[20,34], 'manifesting-generator','sacral','single'],
    [[3,60,21,45], 'manifesting-generator','sacral','split'],
    [[20,34,12,22], 'manifesting-generator','emotional','single'],
    [[20,57,28,38], 'manifestor','splenic','single'],
    [[64,47,1,8,26,44], 'projector','splenic','triple-split'],
    [[64,47,1,8,26,44,6,59], 'generator','emotional','quadruple-split']
  ];
  for(const [gates,type,authority,definition] of scenarios){
    let r=H.buildGraph(gates,[]);
    assert.equal(r.type,type,JSON.stringify(gates));
    assert.equal(r.authority,authority,JSON.stringify(gates));
    assert.equal(r.definition,definition,JSON.stringify(gates));
  }
  assert.equal(H.buildGraph([20],[34]).strategy,'wait-to-respond');
  assert.equal(H.buildGraph([1],[1]).gates[0].source,'both');
});
for(const f of fixture)check(f.id+' — all 26 gate.line activations + profile/type/definition',()=>{
  let r=H.compute(Date.parse(f.birth));
  assert.deepEqual(r.personality.map(x=>x.body),bodyOrder);
  assert.deepEqual(r.design.map(x=>x.body),bodyOrder);
  assert.deepEqual(r.personality.map(glyph),f.personality.split(' '));
  assert.deepEqual(r.design.map(glyph),f.designGates.split(' '));
  assert.ok(Math.abs(r.designMs-Date.parse(f.design))<=f.toleranceMs);
  assert.equal(r.type,f.type);
  assert.equal(r.profile,f.profile);
  assert.equal(r.definition,f.definition);
  assert.equal(r.authority,f.authority);
  assert.deepEqual(r.incarnationCross,f.cross);
  if(f.channels)assert.deepEqual(r.definedChannels,f.channels);
});
check('true node default matches historical reference, mean is explicitly opt-in',()=>{
  let t=Date.parse(fixture[0].birth), r=H.compute(t), m=H.compute(t,{nodeMode:'mean'});
  assert.equal(r.nodeMode,'true'); assert.equal(m.nodeMode,'mean');
  assert.equal(glyph(r.personality[3]),'12.4'); assert.equal(glyph(m.personality[3]),'12.5');
  assert.equal(glyph(r.design[3]),'15.6'); assert.equal(glyph(m.design[3]),'15.4');
  for(let i=0;i<13;i++)if(i!==3&&i!==4){
    assert.equal(glyph(r.personality[i]),glyph(m.personality[i]));
    assert.equal(glyph(r.design[i]),glyph(m.design[i]));
  }
});
check('240 dates across 1900–2100: solar arc, opposition, consistent graph, 12 valid profiles',()=>{
  const validProfiles=new Set(['1/3','1/4','2/4','2/5','3/5','3/6','4/6','4/1','5/1','5/2','6/2','6/3']);
  const seen=new Set(), types=new Set();
  for(let i=0;i<240;i++){
    let t=Date.UTC(1900+Math.floor(i*201/240),i%12,1+(i*7)%28,(i*13)%24,(i*17)%60);
    let r=H.compute(t);
    assert.equal(r.personality.length,13);assert.equal(r.design.length,13);
    assert.equal(r.gates.length,64);assert.equal(r.channels.length,36);assert.equal(r.centers.length,9);
    assert.ok(r.designMs<t-80*86400000&&r.designMs>t-100*86400000);
    assert.ok(Math.abs(diff(r.personality[0].lon,r.design[0].lon)-88)<2e-7);
    for(const a of [r.personality,r.design]){
      assert.ok(Math.abs(Math.abs(diff(a[0].lon,a[1].lon))-180)<1e-8);
      assert.ok(Math.abs(Math.abs(diff(a[3].lon,a[4].lon))-180)<1e-8);
      assert.equal(a[0].line,a[1].line);assert.equal(a[3].line,a[4].line);
      for(const x of a){
        assert.ok(x.gate>0&&x.gate<=64&&x.line>0&&x.line<=6);
        assert.ok(x.lon>=0&&x.lon<360);
      }
    }
    assert.ok(validProfiles.has(r.profile),r.profile);
    seen.add(r.profile);types.add(r.type);
    let gateSet=new Set(r.activeGates), defined=r.channels.filter(c=>c.defined);
    for(const c of r.channels)assert.equal(c.defined,c.gates.every(g=>gateSet.has(g)));
    for(const c of r.centers)assert.equal(c.defined,defined.some(x=>x.centers.includes(c.id)));
    assert.deepEqual(new Set(r.definitionGroups.flat()),new Set(r.definedCenters));
    assert.ok(r.definitionGroups.length<=4);
  }
  assert.equal(seen.size,12);assert.equal(types.size,5);
});
check('invalid inputs throw; no silent noon estimate or unsupported node fallback',()=>{
  for(const t of [null,undefined,NaN,Infinity,'1983-05-07',Date.UTC(1799,0,1),Date.UTC(2201,0,1)])
    assert.throws(()=>H.compute(t));
  assert.throws(()=>H.compute(Date.UTC(2000,0,1),{nodeMode:'either'}));
  assert.throws(()=>H.gateLine(NaN));
  assert.throws(()=>H.buildGraph([0],[]));
  assert.throws(()=>H.buildGraph([65],[]));
  assert.throws(()=>H.lonOf('Chiron',Date.UTC(2000,0,1)));
});
check('26 exact published substructures, 26 computed through tone, 24 through base, Variable PRR DRR',()=>{
  const F=[["personality","Sun",30,16,31,32.8528200784683,[2,4,3,6,4]],["personality","Earth",210,16,31,32.8528200785195,[1,4,3,6,4]],["personality","Moon",330,14,17,58.26223738507,[63,4,1,5,2]],["personality","NorthNode",60,25,50,18.6121802577363,[12,4,3,4,2]],["personality","SouthNode",240,25,50,18.6121802577873,[11,4,3,4,2]],["personality","Mercury",30,24,7,6.94357474711353,[23,6,4,4,2]],["personality","Venus",60,27,58,53.8264273291488,[12,6,5,2,4]],["personality","Mars",30,23,24,56.8228071020974,[23,5,6,1,2]],["personality","Jupiter",240,8,30,48.1953592208015,[9,3,6,5,1]],["personality","Saturn",180,29,56,19.4802519418568,[50,4,5,5,5]],["personality","Uranus",240,7,58,0.490317341423179,[9,3,3,2,1]],["personality","Neptune",240,28,53,12.6291506676534,[10,1,5,1,3]],["personality","Pluto",180,27,37,24.3674009667689,[50,2,2,6,5]],["design","Sun",300,18,31,32.8528214493781,[13,6,4,5,3]],["design","Earth",120,18,31,32.8528214493781,[7,6,4,5,3]],["design","Moon",240,22,53,31.1942797480651,[11,1,2,5,2]],["design","NorthNode",90,3,30,3.99094526314911,[15,6,4,4,4]],["design","SouthNode",270,3,30,3.99094526314911,[10,6,4,4,4]],["design","Mercury",270,22,50,16.1302475436287,[61,3,2,3,1]],["design","Venus",330,11,23,36.4352669180516,[63,1,1,1,4]],["design","Mars",330,16,42,16.1736899000562,[63,6,5,1,4]],["design","Jupiter",240,7,31,38.158848915125,[9,2,6,3,2]],["design","Saturn",210,4,25,6.33336160927911,[28,3,4,3,5]],["design","Uranus",240,8,34,34.9304602149095,[9,4,1,1,3]],["design","Neptune",240,28,29,41.735911006399,[10,1,2,4,3]],["design","Pluto",180,29,30,59.4793504638915,[50,4,3,1,4]]];
  const c=H.compute(Date.UTC(1983,4,7,16)), errors=[];
  const digits=a=>[a.gate,a.line,a.color,a.tone,a.base];
  for(const [side,body,sign,d,min,s,want] of F){
    assert.deepEqual(digits(H.substructure(sign+d+min/60+s/3600)),want);
    const a=c[side].find(x=>x.body===body);
    assert.deepEqual(digits(a).slice(0,4),want.slice(0,4));
    if(a.base!==want[4])errors.push(side+':'+body);
    assert.equal(a.precision,'base-approximate');
  }
  assert.deepEqual(errors,['personality:Neptune','design:Neptune']);
  assert.equal(c.variables.code,'PRR DRR');
  for(const [key,color,tone] of [['determination',4,5],['environment',4,4],['motivation',3,6],['perspective',3,4]]){
    assert.equal(c.variables[key].color,color);
    assert.equal(c.variables[key].tone,tone);
    assert.equal(c.variables[key].orientation,'right');
  }
});
check('all 69,120 substructure midpoint bins, gate/line equivalence',()=>{
  for(let i=0;i<69120;i++){
    let x=302+(i+0.5)/192, a=H.substructure(x),b=H.gateLine(x);
    assert.equal(a.gate,b.gate);assert.equal(a.line,b.line);
    assert.equal(a.color,Math.floor(i/30)%6+1);
    assert.equal(a.tone,Math.floor(i/5)%6+1);
    assert.equal(a.base,i%5+1);
  }
});
check('all 36 channels uniquely assigned to traditional 7 circuit families; four integration channels',()=>{
  const ids=Object.values(H.CIRCUITS).flat();
  assert.equal(ids.length,36);assert.equal(new Set(ids).size,36);
  assert.deepEqual(new Set(ids),new Set(H.CHANNELS.map(c=>c.id)));
  assert.deepEqual(H.CIRCUITS.integration,['10-20','10-57','20-34','34-57']);
  assert.equal(H.CHANNELS.find(c=>c.id==='20-57').circuit,'knowing');
  assert.equal(H.CHANNELS.find(c=>c.id==='10-34').circuit,'centering');
  for(const ch of H.CHANNELS){const g=H.buildGraph(ch.gates,[]);assert.deepEqual(g.circuits.find(c=>c.id===ch.circuit).channels,[ch.id]);}
});
console.log('Human Design: '+checks+' test groups passed.');
