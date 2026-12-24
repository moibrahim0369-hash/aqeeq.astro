/* References: https://kigaku-houi.com/hayamihyou (1926–2035 year and
 * 36 month-table entries); https://m-t-cslt.com/kyusei/kyuseigaku/what/
 * Honmeisei = birth-year star; Getumeisei = birth-month star.
 */
const assert=require('node:assert/strict'),test=require('node:test');
const K=require('../assets/js/kigaku-engine.js'),A=require('../astronomy.min.js');
const refYears=[2,1,9,8,7,6,5,4,3];
test('published Japanese years agree regardless of sex and older API calls',()=>{
  for(let y=1926;y<=2035;y++){
    const expected=refYears[(y-1926)%9];
    for(const female of [false,true,undefined]){
      assert.equal(K.principal(y,female),expected,'year '+y);
      const r=K.compute(A,{year:y,month:6,day:15,hour:12,minute:0,utcOffset:9,female});
      assert.equal(r.principal,expected,'date '+y);
    }
  }
});
test('reference month table all groups and 36 actual dates',()=>{
  const rows=[[[1,4,7],[8,7,6,5,4,3,2,1,9,8,7,6]],[[3,6,9],[5,4,3,2,1,9,8,7,6,5,4,3]],[[2,5,8],[2,1,9,8,7,6,5,4,3,2,1,9]]];
  for(const [group,expected] of rows)for(const y of group)for(let m=0;m<12;m++)assert.equal(K.monthStar(y,m),expected[m]);
  for(const y of [1994,1995,1996])for(let m=0;m<12;m++){
    const civilMonth=(m+1)%12+1,civilYear=y+(civilMonth===1?1:0);
    const r=K.compute(A,{year:civilYear,month:civilMonth,day:15,hour:12,utcOffset:9});
    assert.equal(r.monthIdx,m);
    assert.equal(r.character,rows.find(x=>x[0].includes(r.principal))[1][m]);
  }
});
function localDate(d,offset){
 const q=new Date(d.getTime()+offset*3600000);
 return {year:q.getUTCFullYear(),month:q.getUTCMonth()+1,day:q.getUTCDate(),hour:q.getUTCHours(),minute:q.getUTCMinutes(),utcOffset:offset};
}
test('actual 315° year edge and 12 solar month boundaries for 4 years, Cairo and Tokyo',()=>{
 for(const y of [1994,2021,2025,2026])for(let i=0;i<12;i++){
   const lon=(315+30*i)%360,civilMonth=(i+1)%12,civilYear=y+(civilMonth===0?1:0);
   const term=A.SearchSunLongitude(lon,new Date(Date.UTC(civilYear,civilMonth,1)),20).date;
   for(const offset of [2,9]){
     const before=K.compute(A,localDate(new Date(+term-180000),offset)),after=K.compute(A,localDate(new Date(+term+180000),offset));
     assert.equal(before.monthIdx,(i+11)%12);assert.equal(after.monthIdx,i);
     if(i===0){assert.equal(before.kiYear,y-1);assert.equal(after.kiYear,y);}
   }
 }
});
test('unknown time remains last local minute, not false precision',()=>{
 const b={year:1994,month:2,day:4,utcOffset:9};
 const r=K.compute(A,b),manual=K.compute(A,{...b,hour:23,minute:59});
 assert.equal(r.hasTime,false);assert.equal(r.principal,manual.principal);assert.equal(r.character,manual.character);
});
test('all nine annual boards keep traditional palace order and unique stars',()=>{
 const ordered=['SE','S','SW','E','center','W','NE','N','NW'],refs=[4,9,2,3,5,7,8,1,6],fold=x=>((x-1)%9+9)%9+1;
 for(let center=1;center<=9;center++){
   const y=2026+(10-center)%9;assert.equal(K.universalYearStar(y),center);
   const found=ordered.map(p=>Array.from({length:9},(_,i)=>i+1).find(n=>K.yearBoard(y,n).palace===p));
   assert.deepEqual(found,refs.map(n=>fold(n+center-5)));assert.equal(new Set(found).size,9);
 }
});
