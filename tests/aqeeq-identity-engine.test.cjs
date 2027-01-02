const {test}=require('node:test'),assert=require('node:assert/strict');
const vm=require('node:vm'),fs=require('node:fs'),ctx={window:{}};vm.runInNewContext(fs.readFileSync(require.resolve('../name_readings.js'),'utf8'),ctx);const R=ctx.window.AqeqNameReadings;
const E=require('../assets/js/aqeeq-identity-engine.js'),N=require('../name_engine.js'),L=require('../assets/js/aqeeq-lifepath-core.js'),P=require('../pinnacles_challenges.js');
test('synthetic full chart values and distinct spellings',()=>{
 const a=E.analyze({birthDate:'1996-06-14',birthName:'أحمد علي حسن',latinBirthName:'AHMAD ALI HASAN',currentName:'أحمد حسن',latinCurrentName:'AHMAD HASAN',aliasName:'نور',latinAliasName:'NOUR',asOf:'2026-12-24',purpose:'professional'});
 assert.equal(a.birth.lifePath.value,9);assert.equal(a.birth.attitude.value,2);
 assert.deepEqual(a.birth.periodCycles.map(p=>[p.value,p.startAge,p.endAge]),[[6,0,26],[5,27,53],[7,54,null]]);
 const n=a.names.birth;assert.deepEqual(n.legacy,N.calculateNameNumbers(n.original,{language:'arabic'}));assert.equal(n.abjad.total,281);
 assert.deepEqual([n.latin.expression.rawTotal,n.latin.expression.value,n.latin.soulUrge.value,n.latin.personality.value],[47,11,5,33]);
 assert.deepEqual(n.latin.hiddenPassion,[1]);assert.deepEqual(n.latin.karmicLessons,[2,6,7]);assert.equal(n.latin.balance.value,1);assert.equal(n.latin.subconsciousSelf,6);
 assert.equal(a.names.current.abjad.total,171);assert.equal(a.names.current.latin.expression.value,7);assert.equal(a.names.alias.abjad.total,256);assert.equal(a.names.alias.latin.expression.value,5);
 assert.equal(a.bridges.lifePathExpression.value,7);assert.equal(a.bridges.soulPersonality.value,1);assert.deepEqual(Object.values(a.maturity).slice(0,4).map(x=>x.value),[2,2,7,5]);
 assert.deepEqual(Object.values(a.timing.transits).map(x=>x.letter),['M','I','N']);assert.equal(a.timing.essence.rawTotal,18);assert.equal(a.timing.essence.value,9);
 assert.equal(n.latin.referenceGrouped.expression.value,2);assert.equal(a.comparison.current.pathExpressionBridge.value,2);assert.equal(a.comparison.current.fields[0].sameRoot,false);
 assert.deepEqual(a.birth.pinnacles,P.calculatePinnaclesChallenges(14,6,1996,9).pinnacles);
 assert.deepEqual(a.karmicDebts,P.collectKarmicDebts(14,6,1996,9,n.legacy));
});
test('primary Decoz illustrated examples, age 0 and exact repeated-letter intervals',()=>{
 const m=E.analyze({birthDate:'2000-01-01',birthName:'Mary Elizabeth Johnson',asOf:'2000-01-01'});
 assert.deepEqual(Object.values(m.timing.transits).map(x=>[x.letter,x.value]),[['M',4],['E',5],['J',1]]);assert.equal(m.timing.essence.rawTotal,10);
 const p=E.analyze({birthDate:'1980-01-01',birthName:'Thomas Cruise Mapother',asOf:'2000-01-01'});
 assert.deepEqual(Object.values(p.timing.transits).map(x=>[x.letter,x.value]),[['A',1],['I',9],['H',8]]);assert.equal(p.timing.essence.rawTotal,18);
 const t=E.analyze({birthDate:'2000-01-01',birthName:'Thomas Jones',asOf:'2022-01-01'});
 assert.equal(t.timing.transits.physical.letter,'T');assert.equal(t.timing.transits.physical.cycle,1);assert.equal(t.timing.transits.physical.cycleLength,22);assert.equal(t.timing.mentalSpiritualShared,true);assert.equal(t.timing.transits.mental.letter,t.timing.transits.spiritual.letter);
 const explicit=E.analyze({birthDate:'2000-01-01',birthName:'Mary Jo Elizabeth Hancock-Johnson',birthNameParts:{first:'Mary Jo',middle:'Elizabeth',last:'Hancock-Johnson'},asOf:'2000-01-01'});
 assert.deepEqual(Object.values(explicit.timing.transits).map(x=>x.word),['MARYJO','ELIZABETH','HANCOCKJOHNSON']);
 assert.throws(()=>E.nameProfile({name:'Mary Jo',nameParts:{first:'Jane',last:'Jo'}}));
});
test('leap anniversary, period start boundary and two calendar year portions',()=>{
 const f=asOf=>E.analyze({birthDate:'2000-02-29',birthName:'Mary Elizabeth Johnson',asOf});
 assert.equal(f('2025-02-27').timing.age,24);assert.equal(f('2025-02-28').timing.age,25);assert.equal(f('2024-02-28').timing.age,23);assert.equal(f('2024-02-29').timing.age,24);
 assert.equal(f('2025-02-28').timing.dates.startDate,'2025-02-28');assert.deepEqual(f('2025-02-28').timing.calendarYearEssence.map(x=>x.age),[24,25]);
 const dates=['2023-06-13','2023-06-14','2050-06-13','2050-06-14'];assert.deepEqual(dates.map(d=>E.birthProfile('1996-06-14',d).periodCycles.find(x=>x.isCurrent).index),[1,2,2,3]);
 assert.throws(()=>E.birthProfile('2025-02-29','2026-01-01'));assert.throws(()=>E.birthProfile('1900-02-29','2026-01-01'));
 assert.equal(E.birthProfile('2000-02-29','2000-02-28').age,null);assert.equal(E.analyze({birthDate:'2099-01-01',birthName:'Mary Smith',asOf:'2026-12-24'}).timing.status,'future_birth');
});
test('distinct traditional Abjad, exact letters and legacy Arabic output',()=>{
 assert.equal(E.abjadProfile('أبجد هوز حطي كلمن سعفص قرشت ثخذ ضظغ').total,5995);
 assert.equal(E.abjadProfile('عقيق').total,280);assert.deepEqual(E.abjadProfile('عقيق').letters.map(x=>x.value),[70,100,10,100]);
 assert.equal(E.abjadProfile('آمنة').total,96);assert.equal(E.abjadProfile('عَلِيّ').total,110);
 assert.equal(E.abjadProfile('ABC'),null);assert.equal(E.nameProfile({name:'عقيق'}).latin,null);
 assert.deepEqual(E.nameProfile({name:'عقيق'}).legacy,N.calculateNameNumbers('عقيق'));
 assert.equal(E.nameProfile({name:'عقيق',latinName:'AQEEQ'}).latin.expression.rawTotal,27);
 assert.throws(()=>E.nameProfile({name:'عقيق 123'}));assert.throws(()=>E.nameProfile({name:'عقيق ABC'}));assert.throws(()=>E.nameProfile({name:'عقيق',latinName:'عقيق'}));
});
test('missing values, ties, Y as an explicit phonetic choice, zero bridge',()=>{
 const abc=E.nameProfile({name:'AB'}).latin;assert.deepEqual(abc.hiddenPassion,[1,2]);assert.deepEqual(abc.karmicLessons,[3,4,5,6,7,8,9]);assert.equal(abc.subconsciousSelf,2);
 const all=E.nameProfile({name:'ABCDEFGHI'}).latin;assert.equal(all.subconsciousSelf,9);assert.deepEqual(all.karmicLessons,[]);assert.deepEqual(all.hiddenPassion,[1,2,3,4,5,6,7,8,9]);
 const y=E.nameProfile({name:'Lynn',yVowels:[1]}).latin;assert.equal(y.soulUrge.value,7);assert.equal(E.nameProfile({name:'Lynn'}).latin.soulUrge.value,null);assert.throws(()=>E.nameProfile({name:'Lynn',yVowels:[0]}));
 const z=E.analyze({birthDate:'2000-01-01',birthName:'B B',asOf:'2026-12-24'});assert.equal(z.bridges.lifePathExpression.value,0);assert.equal(z.bridges.soulPersonality,null);
 const one=E.analyze({birthDate:'2000-01-01',birthName:'Nour',asOf:'2026-12-24'});assert.equal(one.timing.essence,null);assert.equal(one.timing.status,'full_birth_name_required');
 const empty=E.analyze({});assert.equal(empty.birth,null);assert.equal(empty.names.birth,null);assert.equal(empty.flags.birthDateMissing,true);assert.equal(empty.flags.birthNameMissing,true);
});
test('birth grid follows both layouts with separate axes and zero excluded',()=>{
 const b=E.birthProfile('1996-06-14','2026-12-24');assert.deepEqual(b.birthGrid.loShu.layout,[[4,9,2],[3,5,7],[8,1,6]]);
 assert.deepEqual(b.birthGrid.phillips.layout,[[3,6,9],[2,5,8],[1,4,7]]);assert.deepEqual(b.birthGrid.digitCounts,{1:2,2:0,3:0,4:1,5:0,6:2,7:0,8:0,9:2});assert.equal(b.birthGrid.loShu.axes.length,8);assert.equal(b.birthGrid.phillips.axes.length,8);assert.deepEqual(b.birthGrid.phillips.planes.map(p=>p.plane),['mental','emotional','practical']);
 assert.ok(b.birthGrid.phillips.axes.some(a=>a.status==='empty'));assert.ok(b.birthGrid.digits.every(x=>x!==0));
 const f=E.birthProfile('2000-01-01','2026-12-24');assert.equal(f.birthGrid.zeros,3);assert.equal(f.birthGrid.digitCounts[1],2);
});
test('date sweep exact original output and gap-free three periods',()=>{
 for(let y=1901;y<=2099;y+=4)for(let m=1;m<=12;m++)for(let d of [1,11,22,28]){
  const iso=[String(y).padStart(4,'0'),String(m).padStart(2,'0'),String(d).padStart(2,'0')].join('-'),b=E.birthProfile(iso,'2099-12-31'),orig=L.lifePath(d,m,y);
  assert.equal(b.lifePath.value,orig);assert.deepEqual(b.pinnacles,P.calculatePinnaclesChallenges(d,m,y,orig).pinnacles);
  assert.equal(b.periodCycles[0].endAgeExclusive,b.periodCycles[1].startAge);assert.equal(b.periodCycles[1].endAgeExclusive,b.periodCycles[2].startAge);assert.equal(b.periodCycles[1].endAgeExclusive-b.periodCycles[1].startAge,27);
  assert.equal(b.periodCycles.filter(p=>p.isCurrent).length,1);
 }
});
test('candidate comparison is factual and original name unaffected',()=>{
 const x=E.compare({birthDate:'1996-06-14',birthName:'أحمد علي حسن',latinBirthName:'AHMAD ALI HASAN',candidates:[{name:'نور',latinName:'NOUR'},{name:'عقيق'}],asOf:'2026-12-24',purpose:'child'});
 assert.equal(x.candidates.length,2);assert.equal(x.base.names.birth.abjad.total,281);assert.equal(x.candidates[0].profile.abjad.total,256);assert.equal(x.candidates[0].contrast.abjadDifference,-25);assert.equal(x.candidates[1].contrast.fields.length,0);assert.equal(x.candidates[1].contrast.legacyComparable,true);assert.equal(x.candidates[1].contrast.legacyFields.length,3);assert.equal(x.candidates[0].contrast.purpose,'child');assert.equal('score' in x.candidates[0].contrast,false);
});
test('personal cycles exactly match the pre-existing Aqeeq year/month/day master policy',()=>{
 for(let y=2024;y<=2029;y++)for(let m=1;m<=12;m++)for(let d of [1,10,11,22,28])for(const b of ['1996-06-14','2000-01-01','1988-11-29','1999-09-25']){
  const when=[y,String(m).padStart(2,'0'),String(d).padStart(2,'0')].join('-'),actual=E.birthProfile(b,when).personalCycles,parts=b.split('-').map(Number),dt=new Date(y,m-1,d,12);
  for(const [k,result] of Object.entries({year:R.calculatePersonalYear(parts[2],parts[1],y),month:R.calculatePersonalMonth(parts[2],parts[1],y,dt),day:R.calculatePersonalDay(parts[2],parts[1],y,dt)})){
   assert.equal(actual[k].value,result.value);assert.equal(actual[k].rawTotal,result.rawTotal);
  }
 }
});

test('additional letter and plane calculations retain raw totals and no fabricated vowels',()=>{
 const a=E.analyze({birthDate:'2000-02-14',birthName:'RYAN ZOE FOX',yVowels:[1]});
 const p=a.names.birth.latin;
 assert.equal(p.specialLetters.cornerstone.letter,'R');assert.equal(p.specialLetters.capstone.letter,'N');assert.equal(p.specialLetters.firstVowel.letter,'Y');
 assert.equal(p.familyName.rawTotal,6+6+6);assert.equal(p.firstNameTotal,9+7+1+5);
 assert.equal(a.rationalThought.value,9);
 assert.equal(Object.values(p.planes).reduce((s,r)=>s+r.letterCount,0),p.letters.length);
 assert.equal(Object.values(p.planes).reduce((s,r)=>s+r.rawTotal,0),p.expression.rawTotal);
 const letters=E.latinProfile('ABCDEFGHIJKLMNOPQRSTUVWXYZ');
 assert.deepEqual(Object.fromEntries(Object.entries(letters.planes).map(([k,r])=>[k,r.letters.map(x=>x.letter).join('')])),{physical:'DEMW',mental:'AGHJLNP',emotional:'BIORSTXZ',intuitive:'CFKQUVY'});
 assert.equal(E.latinProfile('BRR').specialLetters.firstVowel,null);assert.equal(E.latinProfile('BRR').familyName,null);
 assert.equal(E.analyze({birthDate:'2000-02-14',birthName:'أحمد'}).rationalThought,null);
 assert.deepEqual(E.analyze({birthName:'MME'}).latinKarmicDebts,[{field:'expression',debt:13}]);
});
