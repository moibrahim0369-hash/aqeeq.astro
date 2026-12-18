'use strict';
const assert = require('node:assert/strict');
const test = require('node:test');
const C = require('../assets/js/aqeeq-lifepath-core.js');
const M = require('../assets/js/matrix-method-adapter.js');
const P = require('../pinnacles_challenges.js');
const N = require('../name_engine.js');

test('strict birth date validation for ISO, object dates and direct Life Path', () => {
  for (const [y,m,d] of [[1900,2,29],[2023,2,29],[2026,4,31],[2026,0,1],[2026,13,1],[2026,1,0],[2026,1,1.5],[2026,NaN,1]]) {
    assert.equal(C.lifePath(d,m,y),null);
    assert.throws(() => M.calculateDestinyMatrix({year:y,month:m,day:d}));
  }
  for(const s of ['','not-a-date','2026--01','2026-02-31','2026-1-0','2026-01-01extra','2026-2/1']) {
    assert.equal(C.fromISO(s),null);
    assert.throws(() => M.calculateDestinyMatrix(s));
  }
  assert.equal(C.fromISO('2000-02-29'),6);
  assert.deepEqual(M.normalizeBirthDate('2000-02-29'),{year:2000,month:2,day:29});
  assert.deepEqual(M.normalizeBirthDate({year:'2000',month:'2',day:'29'}),{year:2000,month:2,day:29});
  assert.throws(() => M.reduceArcana(NaN)); assert.throws(() => M.reduceArcana(Infinity));
});
test('locked life-path method remains unchanged for every valid calendar date (1900–2026)', () => {
  const R = n => { while(n>9 && ![11,22,33].includes(n)) n=[...String(n)].reduce((a,c)=>a+Number(c),0); return n; };
  let count=0;
  for(let y=1900;y<=2026;y++) for(let m=1;m<=12;m++) for(let d=1;d<=new Date(y,m,0).getDate();d++){
    const expected=R([...String(d)+String(m)+String(y)].reduce((a,c)=>a+Number(c),0));
    assert.equal(C.lifePath(d,m,y),expected);
    count++;
  }
  assert.ok(count>46000);
  assert.equal(C.fromISO('1980-01-19'),11); assert.equal(C.fromISO('2002-09-09'),22); assert.equal(C.fromISO('1975-10-19'),33);
  for(const [d,m,y] of [[19,1,1980],[9,9,2002],[19,10,1975],[25,9,1999]]) {
    const p=P.calculatePinnaclesChallenges(d,m,y,C.lifePath(d,m,y));
    assert.equal(p.pinnacles.length,4); assert.equal(p.challenges.length,4);
    for(const x of p.challenges) assert.ok(x.value>=0 && x.value<=8);
  }
});
test('matrix forecast month anniversaries never skip February; leap birthday and cycle boundaries', () => {
  let f=M.calculateForecast('1999-01-31',new Date(2026,1,28,12));
  assert.equal(f.months[1].from,'2026-02-28');
  assert.equal(f.currentMonth.index,2);
  assert.equal(f.dayAt(2026,1,30),null);
  assert.throws(()=>f.dayAt(2026,2,31));
  f=M.calculateForecast('2000-02-29',new Date(2026,2,1,12));
  assert.equal(f.yearRange.from,'2026-03-01');
  assert.equal(f.age,26);
  assert.throws(()=>M.calculateForecast('2026-12-31',new Date(2026,11,18,12)));
  for (const date of ['1999-01-31','2000-02-29','1990-03-30','1985-12-31']) {
    const r=M.calculateForecast(date,new Date(2026,10,18,12));
    assert.equal(r.months[0].from,r.yearRange.from);
    assert.equal(r.months[11].to,r.yearRange.to);
    for(let i=1;i<12;i++){
      const n=new Date(r.months[i-1].to+'T00:00:00Z'); n.setUTCDate(n.getUTCDate()+1);
      assert.equal(n.toISOString().slice(0,10),r.months[i].from);
    }
  }
});
test('name calculation: diacritics and equivalent spellings agree; Arabic and Latin systems remain separate',()=>{
  let a=N.calculateNameNumbers('مُحَمَّد إِبْرَاهِيم'), b=N.calculateNameNumbers('محمد ابراهيم');
  assert.equal(a.expression.value,b.expression.value); assert.equal(a.soulUrge.value,b.soulUrge.value);
  const c=N.calculateNameNumbers('Mohamed Ibrahim');
  assert.equal(c.language,'latin'); assert.ok(c.expression.value>0);
  assert.throws(()=>N.calculateNameNumbers('محمد Ibrahim'));
});
