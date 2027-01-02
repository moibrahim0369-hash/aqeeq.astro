const test=require('node:test'),assert=require('node:assert/strict');
const N=require('../assets/js/vedic-numerology-core.js'),R=require('../assets/js/vedic-numerology-readings.js');
test('Indian root calculation follows documented Johari example, no masters and actual dates',()=>{
 const p=N.birth('1934-05-12');assert.deepEqual(p.moolank.chain,[12,3]);assert.deepEqual(p.bhagyank.chain,[25,7]);
 assert.deepEqual(N.birth('1992-07-14').bhagyank.chain,[33,6]);
 assert.deepEqual(N.birth('2000-02-29').moolank.chain,[29,11,2]);
 for(const s of ['2023-02-29','2100-02-29','1999-00-02','1999-04-31','abc','1899-12-31','2101-01-01'])assert.throws(()=>N.birth(s));
 assert.equal(N.PLANETS[4],'راهو');assert.equal(N.PLANETS[7],'كيتو');
});
test('26 Chaldean letters, a user-defined Latin spelling, raw versus grouped, explicit Y',()=>{
 assert.equal(Object.keys(N.LETTERS).length,26);
 for(const [i,chars] of ['AIJQY','BKR','CGLS','DMT','EHNX','UVW','OZ','FP'].entries())for(const c of chars)assert.equal(N.LETTERS[c],i+1);
 const a=N.chaldeanName('JOHN SMITH');assert.deepEqual(a.namank.chain,[35,8]);assert.deepEqual(a.grouped.chain,[17,8]);
 assert.deepEqual(N.chaldeanName('JON').namank.chain,[13,4]);
 assert.equal(N.chaldeanName('Y').soul,null);assert.equal(N.chaldeanName('Y',{yVowels:[0]}).soul.root,1);
 assert.equal(N.chaldeanName('A').personality,null);assert.equal(N.chaldeanName('ÉLIE').namank.raw,N.chaldeanName('ELIE').namank.raw);
 for(const v of ['أحمد','JOHN أحمد','A123',' ','<a>'])assert.throws(()=>N.chaldeanName(v));
 assert.throws(()=>N.chaldeanName('JOHN',{yVowels:[1]}));
 for(let i=10;i<=52;i++){assert.equal(R.compound(i).number,i);assert.ok(R.compound(i).title&&R.compound(i).text);}
 assert.equal(R.compound(33).reference,24);assert.equal(R.compound(46).reference,37);assert.equal(R.compound(52).reference,43);assert.equal(R.compound(53),null);
});
test('Lo Shu counts, full/empty line and overlay use nonzero DOB digits only',()=>{
 const a=N.birth('2000-02-29'),b=N.birth('1999-11-15');
 assert.deepEqual(a.loShu.counts,[0,0,3,0,0,0,0,0,0,1]);assert.equal(a.loShu.lines.length,8);
 const x=N.compare(a,b);assert.deepEqual(x.overlay.counts,a.loShu.counts.map((n,i)=>n+b.loShu.counts[i]));
 assert.deepEqual(x.sharedMissing,N.NUMS.filter(n=>x.overlay.counts[n]===0));
 assert.deepEqual(x.firstMissingFilled,a.loShu.missing.filter(n=>b.loShu.counts[n]>0));
});
test('81 directional relations verified, e.g. Sun/Mercury differs by direction',()=>{
 const t=N.friendship(1,5);assert.equal(t.ab,'N');assert.equal(t.ba,'F');
 for(let i=1;i<=9;i++)for(let j=1;j<=9;j++){const x=N.friendship(i,j);assert.match(x.ab,/^[FNE]$/);assert.equal(x.ab,N.friendship(j,i).ba);if(i===j)assert.equal(x.ab,'F');}
 assert.throws(()=>N.friendship(0,9));
});
test('45-year modern Dasha and birthday annual boundary follow worked example exactly',()=>{
 const p=N.birth('1988-08-14'),before=N.timing(p,'2026-08-13'),now=N.timing(p,'2026-08-14'),next=N.timing(p,'2027-08-14');
 assert.equal(before.active.number,2);assert.equal(now.active.number,3);assert.equal(now.active.startAge,38);assert.equal(now.active.start,'2026-08-14');assert.equal(now.active.endExclusive,'2029-08-14');
 assert.deepEqual(now.antar.chain,[54,9]);assert.deepEqual(next.antar.chain,[57,12,3]);assert.equal(before.antar.year,2025);
 assert.equal(N.timing(p,'2033-08-13').active.number,4);assert.equal(N.timing(p,'2033-08-14').active.number,5);
 assert.equal(now.firstCycle.at(-1).endAge,45);assert.equal(N.reduce(1).root,1);
 assert.throws(()=>N.timing(p,'1988-08-13'));
});
test('leap birth convention and exact 365/366 day proportional coverage; roots 1–9 all tested',()=>{
 const b=N.birth('2000-02-29');
 assert.equal(N.timing(b,'2025-02-27').age,24);assert.equal(N.timing(b,'2025-02-28').age,25);
 for(const dt of ['2024-02-29','2025-02-28','2027-05-15','2028-02-29']){
  const t=N.timing(b,dt),days=(Date.parse(t.antar.endExclusive)-Date.parse(t.antar.start))/86400000;assert([365,366].includes(days));
  assert.equal(t.pratyantar[0].number,t.antar.root);assert.equal(t.pratyantar[0].start,t.antar.start);assert.equal(t.pratyantar.at(-1).endExclusive,t.antar.endExclusive);
  assert.equal(t.pratyantar.reduce((s,v)=>s+v.days,0),days);assert.equal(t.pratyantar.filter(r=>r.active).length,1);
  for(let i=1;i<9;i++)assert.equal(t.pratyantar[i-1].endExclusive,t.pratyantar[i].start);
 }
 for(let i=1;i<=9;i++){const p=N.birth('2001-01-0'+i);const t=N.timing(p,'2001-01-0'+i);assert.equal(t.active.number,i);assert.equal(t.active.endAge,i);assert.equal(t.periods.at(-1).endAge,45);}
});
test('name and birthday karma indicators are source-local not past-life evidence',()=>{
 const p=N.birth('2000-01-13'),n=N.chaldeanName('JON'),x=N.indicators(p,n);assert(x.debts.some(v=>v.label==='يوم الميلاد'&&v.number===13));assert(x.debts.some(v=>v.label==='الاسم الكلداني'&&v.number===13));assert(x.karmicPlanets.some(v=>v.number===4));assert.equal(N.indicators(p,N.chaldeanName('JOHN')).nameWarning,18);
});
test('Kua year-only formulas and substitutions, experimental digits, no fake identifiers',()=>{
 assert.deepEqual(N.kua(1978),{solarYear:1978,male:4,female:2,maleGroup:'شرق',femaleGroup:'غرب'});
 assert.equal(N.kua(2000).male,9);assert.equal(N.kua(2000).female,6);
 let male5=0,female5=0;for(let y=1900;y<=2100;y++){const r=N.reduce(y).root;if(N.reduce(11-r).root===5){assert.equal(N.kua(y).male,2);male5++;}if(N.reduce(r+4).root===5){assert.equal(N.kua(y).female,8);female5++;}}
 assert(male5&&female5);assert.throws(()=>N.kua(0));
 const x=N.digitString('١٥٢٤');assert.deepEqual(x.sum.chain,[12,3]);assert.equal(x.pairs.length,3);assert.throws(()=>N.digitString('123456789'));assert.throws(()=>N.digitString('0000'));
});

test('calendar year, month, day roots and Indian graha mapping at Gregorian boundaries',()=>{
 const p=N.birth('1988-08-14');
 const d=N.timing(p,'2026-08-14');assert.deepEqual(d.personalYear.chain,[23,5]);assert.deepEqual(d.personalMonth.chain,[13,4]);assert.deepEqual(d.personalDay.chain,[18,9]);
 assert.deepEqual([d.personalYear.planet,d.personalMonth.planet,d.personalDay.planet],['عطارد','راهو','المريخ']);
 const root=n=>1+(n-1)%9; for(const dt of ['2026-12-31','2027-01-01','2027-01-31','2027-02-01','2028-02-28','2028-02-29','2028-03-01','2028-12-31','2029-01-01']){
  const [y,m,d]=dt.split('-').map(Number),x=N.timing(p,dt),Y=root(14+8+y),M=root(Y+m),D=root(M+d);
  assert.deepEqual([x.calendarYear,x.calendarMonth,x.calendarDay],[y,m,d]);assert.deepEqual([x.personalYear.root,x.personalMonth.root,x.personalDay.root],[Y,M,D]);
  for(const field of ['personalYear','personalMonth','personalDay'])assert.equal(x[field].planet,N.PLANETS[x[field].root]);
 }
 for(let i=1;i<=9;i++){const x=N.timing(N.birth('2001-01-0'+i),'2026-01-01');assert.equal(x.personalYear.planet,N.PLANETS[x.personalYear.root]);}
});

test('Vedic square matches all 81 multiplication digital roots independently of Lo Shu',()=>{
 const square=N.vedicSquare();assert.equal(square.length,9);assert(square.every(row=>row.length===9));
 for(let i=1;i<=9;i++)for(let j=1;j<=9;j++){assert.equal(square[i-1][j-1],1+(i*j-1)%9);assert.equal(square[i-1][j-1],square[j-1][i-1]);}
 assert.deepEqual(square[2],[3,6,9,3,6,9,3,6,9]);assert.deepEqual(square[8],Array(9).fill(9));assert.equal(square[7][6],2);
 const p=N.birth('1988-08-14');assert.equal(square[p.moolank.root-1][p.bhagyank.root-1],6);
 square[0][0]=0;assert.equal(N.vedicSquare()[0][0],1);
});
